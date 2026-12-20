# Đọc hiểu server MediCare
> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-19 | **Chủ sở hữu:** Chưa xác định

Tài liệu này giải thích server hiện có trong `server/src/` theo cách lần lượt từ lúc chương trình khởi động đến khi xử lý một HTTP request. Nội dung được viết từ mã nguồn và test đang có; đây không phải là hợp đồng API chính thức. Thư mục `docs/` mà `AGENTS.md` trỏ tới không có trong checkout này, nên các endpoint, quy tắc nghiệp vụ hay mã lỗi chưa thể xác nhận theo tài liệu dự án.

## 1. Server hiện làm gì?

Server là ứng dụng Node.js viết bằng TypeScript, dùng `node:http` để nhận request. Hiện có một module duy nhất là `health`, dùng để kiểm tra kết nối database. Các lớp được nối với nhau bằng cách truyền dependency rõ ràng; không có DI container hay tự động quét thư mục.

Khi chạy bình thường, server lắng nghe cổng `3000`. Route health check được đăng ký với tiền tố mặc định `/api/v1`, nên đường dẫn hiện tại là:

```text
GET /api/v1/health/check
```

Với kết nối database hoạt động, server trả HTTP `200`. Khi không lấy được kết nối hoặc ping thất bại, server trả HTTP `503`. Đây là mô tả hành vi từ code, không khẳng định rằng các response đã được phê duyệt làm API contract.

## 2. Bản đồ thư mục

```text
server/
├── src/
│   ├── main.ts                         Điểm bắt đầu tiến trình
│   ├── app.ts                           Lắp ráp ứng dụng và tạo HTTP handler
│   ├── routes/
│   │   ├── index.ts                     Đăng ký các module và gom route
│   │   └── types/route.type.ts          Các kiểu dữ liệu của route/response
│   ├── modules/
│   │   ├── index.ts                     Barrel export các module
│   │   └── health/                      Route, controller, service, repository
│   ├── infrastructure/
│   │   ├── http/                        Dispatcher xử lý request/response
│   │   └── database/                    MariaDB pool và adapter health repository
│   └── shared/responseHepler/           Response thành công và xử lý lỗi chung
└── tests/
    └── health.integration.test.ts       Test HTTP health check từ đầu đến cuối
```

Tên thư mục `responseHepler` đang được viết như vậy trong source. Tài liệu này giữ nguyên tên để bạn tìm được đúng đường dẫn.

## 3. Luồng khởi động

### 3.1 `src/main.ts`

Đây là entry point. File gọi `startServer()` từ `app.ts`. Nó không tự cấu hình route hay truy cập database trực tiếp.

### 3.2 `src/app.ts`

`createApp()` là nơi ghép các phần để tạo request handler:

1. Nhận database dependency. Nếu không truyền vào, tạo `new Database()` thật.
2. Gọi `registerRoutes({ database })` để tạo registry các route.
3. Tạo `Dispatcher` từ registry đó.
4. Trả về hàm nhận `req` và `res`, rồi chuyển tiếp chúng cho `dispatcher.distributing()`.

Tham số database chỉ yêu cầu có phương thức `healthCheck()`. Dùng kiểu `Pick<Database, "healthCheck">` giúp test cung cấp một đối tượng nhỏ thay vì cần MariaDB thật.

`startServer()` gọi `createApp()`, truyền handler cho `createServer()` của `node:http`, rồi mở cổng cố định `3000`. Bản thân hàm hiện chưa đăng ký xử lý đóng pool khi tiến trình dừng.

### 3.3 Sơ đồ khởi động

```text
main.ts
  └── startServer()                   app.ts
        └── createApp()
              ├── new Database()       nếu không được inject database
              ├── registerRoutes()
              │     └── HealthModule()
              └── new Dispatcher(routeMap)
                    └── node:http createServer(handler)
```

## 4. Đăng ký và biểu diễn route

### 4.1 `src/routes/types/route.type.ts`

File định nghĩa các kiểu dùng chung:

- `HttpMethod`: các method được khai báo gồm `GET`, `POST`, `PUT`, `PATCH`, `DELETE`.
- `HttpResponse<T>`: dữ liệu nội bộ handler trả về. `statusCode` và `message` là tùy chọn; `data` là bắt buộc.
- `RouteHandler`: nhận body đã parse (hoặc `null`), `IncomingMessage`, và `params` tùy chọn; có thể trả response đồng bộ hoặc qua Promise.
- `RouteDefinition`: một endpoint gồm method, đường dẫn tương đối trong nhóm, handler, và cờ `authRequired` tùy chọn.
- `RouteGroup`: một `prefix` cùng danh sách endpoint của nhóm.

Lưu ý: `HttpResponse` ở đây là kiểu kết quả nội bộ. JSON gửi ra client được tạo bởi `sendSuccess()`; hai cấu trúc này không giống hệt nhau.

### 4.2 `src/routes/index.ts`

`registerRoutes()` tạo danh sách module đang bật, hiện chỉ có `HealthModule`. Tiền tố API lấy từ biến môi trường `API_PREFIX`; nếu không có thì dùng `/api/v1`. Kết quả được biến thành `Map`, trong đó key là prefix của module.

Việc liệt kê module tường minh giúp nhìn thấy module nào được bật. Không có cơ chế tự tìm module mới trong filesystem.

### 4.3 `src/modules/index.ts`

Đây là barrel export: nơi xuất `HealthModule` từ thư mục `health`. Registry import module qua điểm xuất chung này.

## 5. Health module: các lớp và trách nhiệm

Module nằm trong `src/modules/health/`. Có thể đọc theo hướng request đi vào: route → controller → service → repository interface → database adapter.

### 5.1 `health.module.ts`: factory/wiring

`HealthModule()` nhận database và API prefix, rồi tạo các đối tượng cần thiết theo thứ tự:

1. `DatabaseHealthRepository(database)` — adapter dùng database để kiểm tra kết nối.
2. `new Service(repository)` — service phụ thuộc vào repository contract.
3. `new Controller(service)` — controller phụ thuộc vào service.
4. Tạo prefix bằng cách bỏ dấu `/` ở cuối API prefix, sau đó nối `/health`.
5. Trả `RouteGroup` gồm prefix và kết quả `Routes(controller)`.

Factory này là điểm nối dependency của module. Nó không xử lý request và không chứa logic kiểm tra DB.

### 5.2 `health.route.ts`: khai báo endpoint

`Routes(controller)` trả về một mảng có một route:

- Method: `GET`
- Path trong nhóm: `/check`
- Handler: gọi `healthController.check()`
- `authRequired`: `false`

Ghép prefix mặc định `/api/v1/health` với path `/check` tạo thành URL `/api/v1/health/check`.

### 5.3 `health.controller.ts`: chuyển kết quả thành HTTP response

`Controller.check()` gọi `healthService.check()`. Nếu trạng thái không phải `ok`, nó ném `ApiError("SERVICE_UNAVAILABLE")`. Nếu thành công, trả về response nội bộ gồm status code `200`, message `Health check passed`, và data dạng:

```json
{
  "status": "ok",
  "database": "connected"
}
```

Controller là nơi biến trạng thái use case thành kết quả HTTP hoặc lỗi API. Trong module hiện tại nó không đọc URL hay parse body.

### 5.4 `health.service.ts`: kết quả use case

`Service.check()` gọi `healthRepository.checkDatabase()`. Boolean `true` được chuyển thành `{ status: "ok", database: "connected" }`; `false` thành `{ status: "unavailable", database: "disconnected" }`.

Service không biết MariaDB cụ thể ra sao. Nó chỉ dùng interface repository.

### 5.5 `health.repository.ts`: hợp đồng dữ liệu của module

Interface `Repository` chỉ yêu cầu `checkDatabase(): Promise<boolean>`. Service phụ thuộc vào interface này, thay vì import trực tiếp MariaDB hoặc `Database`.

Tên type `Repository` khá chung; khi đọc code hãy xác định file/module chứa nó để biết đây là health repository.

### 5.6 `infrastructure/database/health.repository.ts`: adapter

`DatabaseHealthRepository` triển khai interface repository của health module. Phương thức `checkDatabase()` chỉ chuyển tiếp lời gọi tới `database.healthCheck()`.

Đây là cầu nối giữa abstraction mà module cần và database infrastructure thật.

## 6. Dispatcher: vòng đời của một request

`src/infrastructure/http/Dispatcher.ts` nhận `IncomingMessage` và `ServerResponse`. Phương thức `distributing()` thực hiện các bước sau trong `try/catch`:

1. `getMethod()` đọc HTTP method và chuyển thành chữ hoa. Nếu không có method, ném `METHOD_NOT_ALLOWED`.
2. `getPathname()` parse URL để lấy pathname và chuẩn hóa dấu `/` lặp, dấu `/` ở đầu/cuối.
3. `findRoute()` trong `infrastructure/http/routeMatcher.ts` tìm route theo toàn bộ pathname. Các đoạn `:param` khớp một segment và được trích thành `params`.
4. Nếu route không tồn tại, ném `ROUTE_NOT_FOUND` để bộ xử lý lỗi gửi response.
5. Nếu route có `authRequired`, hiện tại nhánh này chưa làm gì. Vì vậy cờ này chưa bảo vệ endpoint.
6. Với method của route là `POST`, `PUT`, hoặc `PATCH`, đọc body JSON. Các method khác không đọc body và body gửi vào handler là `null`.
7. Gọi handler với body, request và params đã trích.
8. Gửi kết quả thành công bằng `sendSuccess()`, mặc định message `Success` và status `200` nếu handler không cung cấp.
9. Nếu bước nào ném lỗi, `handleError()` ánh xạ lỗi thành JSON HTTP error.

### 6.1 Cách `findRoute()` tìm route

Hàm duyệt các `RouteGroup` đã đăng ký, so khớp từng segment sau chuẩn hóa, và yêu cầu method trùng khớp. Segment route bắt đầu bằng `:` là tham số động; ví dụ `/doctors/:doctorId` khớp `/doctors/42` và tạo `params: { doctorId: "42" }`. Giá trị tham số được URL decode. Nếu nhiều route khớp, route có nhiều segment tĩnh hơn được ưu tiên, nên `/doctors/search` thắng `/doctors/:doctorId`.

Với URL health mặc định:

```text
pathname: /api/v1/health/check
prefix:   /api/v1/health
endpoint: /check
```

Nếu không có route phù hợp, Dispatcher trả `ROUTE_NOT_FOUND`. Route động hiện nhận đúng một segment cho mỗi tham số; wildcard, tham số tùy chọn và segment path dạng `*` chưa được hỗ trợ.

### 6.2 Đọc body JSON

`readBody()` áp dụng các quy tắc đang có:

- Header `Content-Type` phải có chứa `application/json`, nếu không sẽ ném `UNSUPPORTED_MEDIA_TYPE`.
- Body được đọc theo chunks để tránh phải nhận toàn bộ dữ liệu một lần trước khi kiểm tra kích thước.
- Giới hạn hiện tại là `1 MB` (`1024 * 1024` bytes). Vượt giới hạn sẽ ném `OVER_SIZE_REQUEST_BODY`.
- Body rỗng trả về `null`.
- Body không phải JSON hợp lệ ném `INVALID_JSON_FORMAT`.
- Lỗi đọc stream khác được đổi thành `BAD_REQUEST`.

Sau khi parse, giá trị được khai báo là `unknown`. Dispatcher không kiểm tra schema hay xác thực cấu trúc dữ liệu; hiện chưa có module nào dùng POST/PUT/PATCH trong route registry.

## 7. Database infrastructure

### 7.1 `db.config.ts`

Cấu hình pool đọc từ biến môi trường:

| Biến | Mặc định hiện tại |
|---|---|
| `DB_HOST` | `localhost` |
| `DB_PORT` | `3306` |
| `DB_USER` | `root` |
| `DB_PASSWORD` | chuỗi rỗng |
| `DB_NAME` | `db_medicare` |

Ngoài ra pool đặt `connectionLimit: 10` và `acquireTimeout: 10000`. Đây là giá trị mặc định trong code; việc dùng cấu hình nào khi deploy cần xác nhận với thiết lập môi trường thật.

### 7.2 `db.ts`

Constructor tạo MariaDB connection pool bằng `mariadb.createPool(databaseConfig)`.

- `healthCheck()` mượn một connection, gọi `ping()`, trả `true` nếu thành công và `false` nếu lỗi. Nếu lấy được connection, nó được `release()` trong `finally`.
- `query<T>(sql, values)` gửi câu SQL và tham số tới pool, rồi ép kết quả thành kiểu `T`. Đây là generic TypeScript, không tự xác minh cấu trúc dữ liệu lúc chạy.
- `close()` đóng pool bằng `pool.end()`.

Health module hiện chỉ dùng `healthCheck()`. Chưa thấy repository nghiệp vụ gọi `query()` trong mã server đã đọc.

### 7.3 `database/index.ts`

Barrel export cho lớp `Database`, để nơi khác import qua `infrastructure/database/index.js`.

## 8. Response và lỗi

### 8.1 Response thành công

`sendSuccess()` dựng envelope JSON có dạng:

```json
{
  "status": "success",
  "message": "Health check passed",
  "data": {
    "status": "ok",
    "database": "connected"
  },
  "meta": {
    "timestamp": "2026-12-19T00:00:00.000Z"
  }
}
```

Timestamp thực tế được tạo tại thời điểm phản hồi bằng `new Date().toISOString()`. `sendJson()` đặt `Content-Type: application/json; charset=utf-8`, ghi status code và serialize body bằng `JSON.stringify()`. Nếu headers đã gửi, nó hủy response bằng `res.destroy()`.

### 8.2 `ApiError` và `errorMap`

`ApiError` mang một `code` thuộc các key của `errorMap`. Dispatcher chỉ coi exception là lỗi đã biết khi nó là instance của `ApiError` và code có trong map. Lỗi khác, bao gồm lỗi không mong đợi, được ánh xạ thành `INTERNAL_SERVER_ERROR`.

Các key và status hiện được định nghĩa:

| Code trong source | HTTP status | Trường hợp dùng trong source |
|---|---:|---|
| `METHOD_NOT_ALLOWED` | 405 | Request không có method |
| `ROUTE_NOT_FOUND` | 404 | Không tìm thấy route |
| `UNSUPPORTED_MEDIA_TYPE` | 415 | Content-Type không phải JSON khi cần đọc body |
| `OVER_SIZE_REQUEST_BODY` | 413 | Body lớn hơn 1 MB |
| `INVALID_JSON_FORMAT` | 400 | Parse JSON thất bại |
| `BAD_REQUEST` | 400 | Lỗi khi đọc request body |
| `SERVICE_UNAVAILABLE` | 503 | Health controller báo DB không sẵn sàng |
| `INTERNAL_SERVER_ERROR` | 500 | Exception không được nhận diện |

Body lỗi dùng envelope tương ứng với response thành công: có `status: "error"`, `message`, `error.code`, và `meta.timestamp`. Code trong envelope là key chuẩn từ `errorMap` (ví dụ `ROUTE_NOT_FOUND`), không phải chuỗi mô tả trong trường `body.code` cũ. Vì vậy client cần đọc response lỗi theo envelope mới. Một số message trong map vẫn còn cách viết chưa chuẩn; việc sửa nội dung các message chưa nằm trong thay đổi này.

`src/shared/responseHepler/index.ts` là barrel export cho `ApiError`, `errorMap`, và `sendSuccess`.

## 9. Test đang có

`tests/health.integration.test.ts` kiểm thử HTTP flow qua `createApp()` và một HTTP server chạy cổng ngẫu nhiên trên loopback. Test truyền một database giả với `healthCheck()` trả về giá trị chỉ định, nên không cần MariaDB thật.

Hai trường hợp được kiểm tra:

1. Database giả trả `true`: endpoint trả `200`, envelope có status `success`, message `Health check passed`, và data xác nhận DB `connected`.
2. Database giả trả `false`: endpoint trả `503`, body có code `Service Unavailable`.

Test này chứng minh đường đi HTTP của health endpoint với hai kết quả DB. Nó không kiểm tra các route chưa tồn tại, đọc JSON body, auth, kết nối MariaDB thật, hay toàn bộ error map.

## 10. Những điểm chưa triển khai hoặc cần xác nhận

- Auth chưa chạy: `authRequired` chỉ được đọc, nhánh xử lý rỗng.
- Health là module nghiệp vụ duy nhất hiện được đăng ký.
- Chưa có repository feature gọi `Database.query()`.
- Chưa thấy schema validation ở Dispatcher; body parse ra chỉ là `unknown`.
- `startServer()` chưa thể hiện lifecycle gọi `Database.close()` khi dừng server.
- API prefix có thể đổi bằng `API_PREFIX`; route mapping cần prefix khớp đúng với nhóm đã đăng ký.
- Cổng server đang cố định là `3000` trong `app.ts`.
- `authRequired` vẫn chưa được thực thi. Dispatcher không xác thực request trước khi gọi handler.
- Error map có một vài nội dung đánh máy/chuỗi không đồng nhất; đây là mô tả, không phải đề xuất tự sửa contract.
- `docs/PROJECT_ARTIFACTS.md` và các tài liệu contract được nêu trong `AGENTS.md` không hiện diện trong checkout này. Vì vậy không thể đối chiếu endpoint, envelope, error code, naming convention hay phạm vi Sprint 1 với quyết định chính thức.

## 11. Cách lần theo một request khi tự đọc source

Với bất kỳ endpoint nào, lần lượt mở:

1. `src/routes/index.ts` để biết module được bật và prefix.
2. `<module>.module.ts` để xem dependency được lắp ráp ra sao.
3. `<module>.route.ts` để tìm method, path và handler.
4. Controller để hiểu ánh xạ HTTP và lỗi.
5. Service để đọc logic use case.
6. Repository interface rồi adapter infrastructure để theo đến nguồn dữ liệu.
7. `Dispatcher.ts` để hiểu routing, body parsing, success/error response.
8. Test liên quan để xem hành vi được kiểm chứng.

Với health hiện tại, tuyến đọc cụ thể là:

```text
routes/index.ts
→ modules/health/health.module.ts
→ modules/health/health.route.ts
→ modules/health/health.controller.ts
→ modules/health/health.service.ts
→ modules/health/health.repository.ts
→ infrastructure/database/health.repository.ts
→ infrastructure/database/db.ts
```

Đánh giá khách quan: kiến trúc hiện tại hợp lý cho một server rất nhỏ, nhưng chưa đủ cơ sở để gọi là kiến trúc đã vững. Nó tách được các trách nhiệm cơ bản; đổi lại, một số lớp hiện chỉ chuyển tiếp lời gọi, còn các hành vi quan trọng như xác thực chưa hoạt động.
Điểm ổn
- Luồng xử lý dễ lần theo: route → controller → service → repository → database. Người mới có thể tìm logic ở lớp tương ứng.
- Health module ít phụ thuộc vào MariaDB: service nhận repository qua constructor; test có thể truyền database giả qua createApp().
- Route đăng ký tường minh: hiện chỉ HealthModule được bật, nên dễ biết server có những module nào.
- Dispatcher tập trung xử lý HTTP: route lookup, parse JSON, response thành công và ánh xạ lỗi không bị lặp trong từng route.
- Test health kiểm tra qua HTTP thật: test đi qua createApp() và node:http, không chỉ gọi trực tiếp service.
Điểm yếu cụ thể
1. Có nhiều lớp nhưng health logic rất mỏng.
   DatabaseHealthRepository.checkDatabase() chỉ gọi tiếp Database.healthCheck(), còn service đổi boolean thành một object trạng thái. Với một endpoint duy nhất, cách chia lớp này tạo thêm file và bước nhảy khi đọc mà chưa đem lại nhiều logic nghiệp vụ. Nó có ích nếu các module sắp phát triển theo cùng cấu trúc; nếu chưa, đây là độ phức tạp hiện tại chứ chưa phải lợi ích đã chứng minh.
2. Hợp đồng route và response bị khai báo hai nơi.
   routes/types/route.type.ts định nghĩa HttpResponse, trong khi infrastructure/http/types/response.type.ts cũng định nghĩa một HttpResponse riêng. Chúng hiện có cấu trúc tương tự nhưng có thể lệch nhau theo thời gian. Cần xác định một kiểu là nguồn chuẩn hoặc bỏ kiểu trùng.
3. Tên Repository quá chung.
   Interface trong modules/health/health.repository.ts chỉ có ý nghĩa khi biết nó thuộc module health. Tên như HealthRepository sẽ tự mô tả tốt hơn khi import, đọc lỗi hoặc tìm kiếm. Đây là vấn đề dễ xử lý, nhưng cần tuân theo naming convention chính thức — tài liệu quy ước hiện không có trong checkout.
4. Dispatcher đang làm nhiều việc và có điểm dễ sai.
   Nó vẫn điều phối method, URL, body, handler và response; route matching đã được tách sang `routeMatcher.ts`. Matcher hỗ trợ segment động `:param`, ưu tiên route có nhiều segment tĩnh hơn, và truyền params cho handler. Wildcard và segment tùy chọn chưa được hỗ trợ.
5. authRequired tạo cảm giác có bảo vệ nhưng hiện không bảo vệ gì.
   Dispatcher có nhánh if (router.authRequired) nhưng thân nhánh rỗng. Nếu route mới đặt cờ này thành true, request vẫn tiếp tục đến handler. Đây là khoảng trống chức năng cần xử lý trước khi dùng cờ đó để bảo vệ dữ liệu hoặc thao tác.
6. Database có cấu hình nhưng chưa thấy vòng đời được quản lý đầy đủ.
   Database.close() tồn tại, nhưng startServer() không gọi nó khi server dừng. Ở môi trường chạy lâu dài, nên quản lý shutdown để pool được đóng có trật tự.
7. Một số lỗi bị biến thành “DB không khả dụng”.
   Database.healthCheck() bắt mọi lỗi và trả false; controller biến mọi false thành 503. Điều này đơn giản, nhưng làm mất thông tin nguyên nhân. Phù hợp với health endpoint chỉ cần báo trạng thái; không phù hợp nếu cần chẩn đoán sự cố từ response này.
8. Lỗi nội bộ bị trả thông tin chi tiết cố định, nhưng chưa theo một envelope chung.
   Response thành công và lỗi hiện cùng có status, message, meta; lỗi có thêm error.code. Chưa có tài liệu contract để xác nhận envelope này. Error map vẫn có một số message chưa chuẩn; nếu client phụ thuộc vào nội dung message thì thay đổi chúng có thể ảnh hưởng client.
9. query<T>() cho phép gọi SQL tùy ý và ép kiểu kết quả.
   Kiểu generic không xác nhận dữ liệu trả về lúc chạy. Đây chưa phải lỗi trong module health vì hiện chưa dùng query(), nhưng các repository mới cần truyền tham số đúng và tự kiểm tra/định kiểu kết quả phù hợp.
10. Đọc body chưa có validation nghiệp vụ.
    Dispatcher parse JSON thành unknown; đây là bước parse, không phải xác thực dữ liệu. Nếu thêm endpoint nhận dữ liệu, module cần kiểm tra kiểu, trường bắt buộc và giới hạn phù hợp trước khi chạy nghiệp vụ.
Kết luận
Với phạm vi hiện tại — một health endpoint — cấu trúc dễ học và tương đối dễ lần theo, nhưng hơi nhiều tầng so với lượng nghiệp vụ đang có. Các vấn đề cần ưu tiên trước khi mở rộng là: hoàn thiện hoặc không dùng authRequired, thống nhất kiểu HttpResponse, có hợp đồng API chính thức để đối chiếu response/error, và quản lý vòng đời database. Còn các lớp repository/service hiện tại nên được đánh giá lại khi có nghiệp vụ thật; chưa cần thêm tầng mới chỉ để giữ hình thức kiến trúc.
