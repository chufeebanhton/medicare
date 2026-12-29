# MediCare Server — Kiến trúc, luồng xử lý và hướng dẫn sử dụng

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-21 | **Chủ sở hữu:** Fee

**Cơ sở mô tả:** mã nguồn đang có trong `server/src/`, được rà soát ngày 2026-12-21. Tài liệu ghi lại hành vi triển khai hiện tại; các điểm cần chú ý ở cuối tài liệu là quan sát từ source, không phải hợp đồng hoặc quyết định thiết kế đã được phê duyệt.

## 1. Mục đích và phạm vi

Tài liệu giúp thành viên mới hiểu cách tiến trình server khởi động, tiếp nhận HTTP request, tìm route, áp dụng xác thực khi được yêu cầu, gọi module, truy cập MariaDB và trả JSON response. Tài liệu cũng chỉ ra trách nhiệm của từng thành phần hạ tầng để người phát triển module biết nơi tích hợp.

Tài liệu này mô tả kiến trúc và hành vi trong code. Nó không định nghĩa hợp đồng API, danh sách endpoint, schema request/response theo từng nghiệp vụ, hay chính sách vận hành production. Mọi sơ đồ nghiệp vụ đều dùng tên tổng quát `module`; không gắn luồng với một module cụ thể.

## 2. Tóm tắt kiến trúc

Server là ứng dụng Node.js dùng `node:http`. `main.ts` khởi động server; `app.ts` lắp ghép route registry, `Dispatcher` và cổng xác thực; các module cung cấp route handler; lớp database tạo pool MariaDB; shared response helpers chuẩn hóa cách ghi JSON.

```mermaid
flowchart LR
    subgraph Bootstrap[Khởi tạo và lắp ghép]
        Main[main.ts] --> Start[startServer]
        Start --> App[app composition]
        App --> Registry[Route registry]
        App --> Dispatcher[Dispatcher]
        App --> AuthDB[Database instance cho authorization]
        AuthDB --> AuthFactory[Authorization handler factory]
        AuthFactory --> Authorization[Authorization handler]
        App --> Listener[node:http server]
    end

    Client[HTTP client] -->|request| Listener
    Listener -->|IncomingMessage / ServerResponse| Dispatcher
    Dispatcher -->|method + pathname + route map| Matcher[Route matcher]
    Registry -->|route definitions| Matcher
    Matcher -->|route + path params hoặc không khớp| Dispatcher

    Dispatcher -->|chỉ khi authRequired = true| Authorization
    Authorization -->|đọc session| SessionStore[(sessions)]
    Authorization -->|xác nhận user| UserStorage[UserStorage]
    UserStorage --> UserTable[(users)]
    Authorization -->|AuthContext hoặc ApiError| Dispatcher

    Dispatcher -->|body + request + params + AuthContext nếu có| ModuleRoute[Module route handler]
    ModuleRoute --> ModuleController[Module controller]
    ModuleController --> ModuleService[Module service]
    ModuleService -->|query| ModuleDatabase[Database infrastructure]
    ModuleDatabase --> BusinessTables[(MariaDB)]
    BusinessTables -->|query result| ModuleDatabase
    ModuleDatabase -->|dữ liệu truy vấn| ModuleService
    ModuleService -->|kết quả xử lý| ModuleController
    ModuleController -->|HttpResponse| ModuleRoute
    ModuleRoute -->|HttpResponse| Dispatcher
    ModuleRoute -.->|ném ApiError hoặc lỗi khác| Dispatcher

    Dispatcher -->|handler trả bình thường| Success[sendSuccess]
    Dispatcher -->|route / auth / body / module lỗi| Error[sendError]
    Success -->|JSON response| Listener
    Error -->|JSON response| Listener
    Listener -->|HTTP response| Client
```

Sơ đồ thể hiện các trách nhiệm chính. Trong source hiện tại, `app.ts` tạo một `Database` rồi truyền vào `createAuthorization()`. Một số service trong module cũng tự tạo `Database` ở phạm vi file; vì vậy không phải mọi truy vấn đều đi qua cùng instance database do app tạo.

### 2.1. Thành phần và trách nhiệm

| Thành phần | Trách nhiệm hiện tại |
| --- | --- |
| Runtime entry | Gọi hàm khởi động server. |
| App composition | Tạo database dùng cho authorization, đăng ký route, tạo `Dispatcher`, dựng HTTP server và lắng nghe cổng. |
| Route registry | Thu thập route group từ các module và lưu theo prefix. |
| `Dispatcher` | Điều phối một request: method/path, route matching, xác thực có điều kiện, đọc JSON body, gọi handler, ghi response và xử lý lỗi. |
| Route matcher | Chuẩn hóa path, so method/path, trích path parameter và chọn route phù hợp nhất. |
| Authorization infrastructure | Đọc bearer token và `user_id`, đối chiếu session trong database, kiểm tra trạng thái session và xác nhận user còn tồn tại. |
| Database infrastructure | Tạo MariaDB connection pool, thực hiện query và quản lý vòng đời connection được mượn. |
| Module | Khai báo route và xử lý logic của phần nghiệp vụ; có thể nhận `AuthContext` khi route yêu cầu xác thực. |
| Shared error/response helpers | Chuyển kết quả và lỗi thành JSON response có timestamp. |

## 3. Khởi động tiến trình

```mermaid
sequenceDiagram
    participant Main as main.ts
    participant App as app.ts
    participant DB as Database
    participant Routes as route registry
    participant Auth as Authorization
    participant HTTP as node:http

    Main->>App: startServer()
    App->>App: createApp()
    App->>DB: new Database()
    App->>Routes: registerRoutes()
    App->>Auth: createAuthorization(database)
    App->>App: new Dispatcher(routes, authorization)
    App-->>Main: RequestListener
    Main->>HTTP: createServer(RequestListener)
    Main->>HTTP: listen(3000)
```

Trình tự trong code:

1. `main.ts` gọi `startServer()`.
2. `startServer()` gọi `createApp()` để lấy `RequestListener`.
3. `createApp()` tạo một `Database`, gọi `registerRoutes()` và tạo `Dispatcher` với route map cùng authorization handler.
4. `startServer()` đưa listener cho `node:http` rồi gọi `listen(3000)`.
5. Pool MariaDB được tạo khi khởi tạo `Database`; kết nối/query được thực hiện khi thành phần sử dụng pool. Source không có bước kiểm tra kết nối bắt buộc trước khi bắt đầu lắng nghe.

Cổng hiện được khai báo cố định bằng `PORT = 3000` trong `app.ts`. `API_PREFIX` được đọc từ môi trường và mặc định là `/api/v1`; route registry ghép prefix chung này với prefix của từng route group. Tài liệu không liệt kê path cụ thể vì không phải hợp đồng API.

## 4. Luồng xử lý request

```mermaid
flowchart TD
    Request[HTTP request] --> Dispatcher[Dispatcher nhận request]
    Dispatcher --> Method[Chuẩn hóa method]
    Method --> Path[Lấy và chuẩn hóa pathname]
    Path --> Match[Tìm route theo method và path]
    Match --> Found{Có route phù hợp?}
    Found -->|Không| RouteError[ApiError ROUTE_NOT_FOUND]
    Found -->|Có| Protected{route.authRequired?}
    Protected -->|Có| Verify[Authorization handler]
    Protected -->|Không| BodyCheck{Route nhận body?}
    Verify --> BodyCheck
    BodyCheck -->|POST / PUT / PATCH| Parse[Kiểm tra Content-Type, giới hạn kích thước, parse JSON]
    BodyCheck -->|Method khác| NullBody[body = null]
    Parse -->|body đã parse| ModuleRoute[Module route handler]
    NullBody -->|body = null| ModuleRoute
    ModuleRoute -->|chuyển tiếp dữ liệu| Controller[Module controller]
    Controller -->|gọi logic nghiệp vụ| Service[Module service]
    Service -->|query nếu cần| Database[(Database / MariaDB)]
    Database -->|kết quả query| Service
    Service -->|kết quả xử lý| Controller
    Controller -->|HttpResponse| ModuleRoute
    ModuleRoute -->|HttpResponse: data / message / statusCode| Dispatcher
    Dispatcher -->|handler trả bình thường| Result[sendSuccess]
    ModuleRoute -.->|ném lỗi| Dispatcher
    RouteError --> Catch[Dispatcher xử lý lỗi]
    Verify -->|ApiError hoặc lỗi DB| Catch
    Parse -->|ApiError| Catch
    Dispatcher -->|ApiError hoặc lỗi không dự kiến| Catch
    Catch --> ErrorResponse[sendError]
    Result --> Client[HTTP client]
    ErrorResponse --> Client
```

Trong nhánh thành công, dữ liệu đi từ `Dispatcher` xuống route handler, controller và service. Service có thể gọi database rồi nhận kết quả truy vấn; sau đó kết quả nghiệp vụ quay ngược qua controller và route handler thành `HttpResponse`. `Dispatcher` lấy `data`, `message` và `statusCode` trong response này để gọi `sendSuccess()`, rồi helper ghi JSON về client. Nếu module ném lỗi ở bất kỳ bước nào, lỗi quay về `Dispatcher` và đi qua `sendError()` thay vì `sendSuccess()`.

`Dispatcher.distributing()` là điểm bao ngoài: nó gọi xử lý request và bắt lỗi phát sinh. Trong `dispatchRequest()`, thứ tự các bước là:

1. Lấy method từ `req.method`, chuyển thành chữ hoa. Nếu method không có, ném `METHOD_NOT_ALLOWED`.
2. Lấy pathname từ URL và đưa qua `normalizePath()`.
3. Gọi `findRoute()` để tìm route theo method và path đã ghép prefix.
4. Nếu không tìm thấy route, ném `ROUTE_NOT_FOUND`.
5. Nếu route có `authRequired: true`, gọi authorization handler trước khi đọc body. Route không bật cờ này sẽ bỏ qua tra session và user.
6. Với route dùng `POST`, `PUT` hoặc `PATCH`, đọc JSON body. Các method còn lại nhận `body = null`.
7. Gọi handler với `(body, req, params, authContext)`. `authContext` chỉ có giá trị khi nhánh xác thực chạy thành công.
8. Ghi log kết quả handler bằng `console.log(result)`, sau đó gọi `sendSuccess()` với `data`, `message` và `statusCode` của kết quả; thiếu message/status thì dùng mặc định.

Xác thực được chạy sau khi route đã khớp và trước khi body được đọc. Vì vậy request đến path không hợp lệ sẽ dừng ở route matching, còn route được bảo vệ sẽ bị từ chối trước khi parse body nếu header/session không hợp lệ.

## 5. Route registry và matching

Mỗi `RouteGroup` có `prefix` và `router`, là danh sách `RouteDefinition`. Một route definition chứa method, path tương đối trong group, handler và `authRequired` tùy chọn. `registerRoutes()` tạo các group từ route factory của module rồi lưu vào `Map<string, RouteGroup>` theo prefix.

Matcher làm việc như sau:

- Chuẩn hóa path bằng cách gộp slash liên tiếp và bỏ slash ở hai đầu; path rỗng trở thành `/`.
- Nối prefix của group với path của route trước khi so với pathname request.
- Chỉ xét route có method trùng chính xác với method đã chuẩn hóa.
- Yêu cầu số segment của route và request bằng nhau.
- Segment route bắt đầu bằng `:` là path parameter; giá trị request được URL decode và đưa vào `params`.
- Segment cố định cũng được URL decode trước khi so sánh.
- Nếu nhiều route cùng khớp, route có nhiều segment cố định hơn được ưu tiên. Nếu số segment cố định bằng nhau, route gặp trước trong quá trình duyệt được giữ lại.
- Giá trị encoded không decode được làm route đó không khớp.

`params` chỉ chứa giá trị chuỗi. `Dispatcher` không chuyển đổi kiểu hoặc xác thực ý nghĩa của path parameter; module chịu trách nhiệm kiểm tra dữ liệu theo nhu cầu của handler.

## 6. Xác thực ở hạ tầng HTTP

### 6.1. Khi nào authorization chạy

`Dispatcher` nhận `AuthorizationHandler` qua constructor. App composition tạo handler bằng `createAuthorization(database)`. Chỉ route có `authRequired: true` mới gọi handler này. Đây là cổng xác thực tại tầng HTTP; module không cần tự gọi `createAuthorization()` để Dispatcher áp dụng kiểm tra.

Route không bật `authRequired` không được hạ tầng tự tra session hoặc user. Tùy chọn này vì vậy là ranh giới bảo vệ theo route, không phải chính sách mặc định áp dụng cho toàn bộ server.

### 6.2. Dữ liệu request được kiểm tra

Authorization handler đọc hai header:

- `Authorization`: phải khớp dạng `Bearer <token>`; tên scheme được so sánh không phân biệt hoa thường và token không được chứa khoảng trắng.
- `user_id`: phải là chuỗi chỉ gồm chữ số, chuyển thành số nguyên an toàn và lớn hơn 0.

Giá trị `user_id` từ client được xem là dữ liệu chưa đáng tin cậy. Nó không tự chứng minh danh tính; hạ tầng chỉ chấp nhận khi giá trị này khớp với `user_id` của session đọc từ database và user tương ứng còn tồn tại.

### 6.3. Luồng tra session và user

```mermaid
sequenceDiagram
    participant D as Dispatcher
    participant A as Authorization
    participant S as Database: sessions
    participant U as UserStorage
    participant DB as Database: users
    participant M as Module handler
    participant R as Response helpers
    participant C as HTTP client

    D->>A: authorize(req), chỉ khi authRequired bật
    A->>A: parse Authorization Bearer và user_id
    alt Header thiếu hoặc sai định dạng
        A-->>D: ApiError UNAUTHORIZED_HEADER
        D->>R: sendError(errorMap)
    else Header hợp lệ
        A->>S: SELECT session theo id = token
        alt Không có session hoặc query / row không hợp lệ
            A-->>D: ApiError UNAUTHORIZED hoặc DB_QUERY_FAIL
            D->>R: sendError(errorMap)
        else Có session
            A->>A: so user_id và kiểm tra revoked / expires_at
            alt user_id không khớp, session bị thu hồi / hết hạn
                A-->>D: ApiError UNAUTHORIZED_USER / UNAUTHORIZED / TOKEN_EXPIRED
                D->>R: sendError(errorMap)
            else Session hợp lệ và user_id khớp
                A->>U: findById(userId)
                U->>DB: SELECT id FROM users WHERE id = ?
                alt User không tồn tại hoặc truy vấn lỗi
                    U-->>A: undefined hoặc ApiError DB_QUERY_FAIL
                    A-->>D: ApiError UNAUTHORIZED_USER hoặc DB_QUERY_FAIL
                    D->>R: sendError(errorMap)
                else User tồn tại
                    U-->>A: StoredUser
                    A-->>D: AuthContext
                    D->>M: handler(..., AuthContext)
                    alt Module trả kết quả bình thường
                        M-->>D: HttpResponse (data, message, statusCode)
                        D->>R: sendSuccess(result.data, message, statusCode)
                    else Module ném lỗi
                        M-->>D: ApiError hoặc lỗi không dự kiến
                        D->>R: sendError(errorMap)
                    end
                end
            end
        end
    end
    R-->>C: HTTP JSON response
```

Nếu authorization thất bại, handler module không được gọi; `Dispatcher` nhận `ApiError` và gọi `sendError()`. Nếu authorization thành công, module trả `HttpResponse` về cho `Dispatcher`; `Dispatcher` mới chọn success helper để kết thúc request. Lỗi do module ném cũng quay về `Dispatcher` và được chuyển qua error helper.

Trong query session, token được truyền bằng placeholder `?`, không nối trực tiếp vào SQL. Query lấy `user_id`, trạng thái hết hạn (`expires_at <= CURRENT_TIMESTAMP`) và trạng thái thu hồi (`revoked_at IS NOT NULL`). Authorization handler sau đó:

1. Từ chối session không tìm thấy bằng `UNAUTHORIZED`.
2. Chuyển `session.userId` thành số và yêu cầu đây là số nguyên an toàn lớn hơn 0; dữ liệu DB không hợp lệ dẫn tới `DB_QUERY_FAIL`.
3. So `user_id` trên header với `user_id` từ session; không khớp thì `UNAUTHORIZED_USER`.
4. Từ chối session đã bị thu hồi bằng `UNAUTHORIZED`.
5. Từ chối session hết hạn bằng `TOKEN_EXPIRED`.
6. Nếu giá trị trạng thái từ driver không thuộc dạng true/false mà code hỗ trợ, trả `DB_QUERY_FAIL` để không coi dữ liệu lạ là session hợp lệ.
7. Gọi `UserStorage.findById()` để xác nhận user còn tồn tại. Không có user thì `UNAUTHORIZED_USER`; lỗi query hoặc row sai dạng thì `DB_QUERY_FAIL`.
8. Trả về `AuthContext` gồm `userId`, `sessionId` và `tokenId`. Hiện tại `sessionId` và `tokenId` cùng nhận giá trị bearer token.

Một request có session hợp lệ thường cần hai truy vấn đọc: một truy vấn session và một truy vấn user. Nếu session không tồn tại, các bước kiểm tra sau không chạy. Request không được bảo vệ không phát sinh hai truy vấn xác thực này.

### 6.4. Loại token theo source hiện tại

Luồng đang triển khai là token opaque có bản ghi database, không phải JWT. Authorization không giải mã JWT, không kiểm tra chữ ký và không đọc JWT claims. Niềm tin được quyết định từ bearer token khớp với session, trạng thái session trong database và sự tồn tại của user.

Một service của module hiện tạo 64 byte ngẫu nhiên, đổi sang chuỗi hex, băm chuỗi đó bằng SHA-256, lưu giá trị hash ở `sessions.id` rồi trả chính giá trị hash cho client. Hạn lưu được gán trong code là 15 phút. Do giá trị trả cho client cũng chính là giá trị lưu làm `sessions.id`, hạ tầng hiện tra cứu trực tiếp bearer token theo session ID. Đây là mô tả source, không phải cam kết về thời hạn hay chính sách token cho API.

## 7. Tích hợp module với hạ tầng

### 7.1. Khai báo route và handler

Module trả một danh sách `RouteDefinition` từ route factory. Route registry gắn danh sách đó với prefix của group. `Dispatcher` chỉ biết route definition và handler; nó không biết mục đích nghiệp vụ của module.

Kiểu `RouteHandler` cho phép nhận:

| Tham số | Giá trị được Dispatcher truyền |
| --- | --- |
| `body` | JSON đã parse cho `POST`/`PUT`/`PATCH`; `null` cho method khác hoặc body rỗng. |
| `req` | Request HTTP gốc (`IncomingMessage`). |
| `params` | Object chứa các path parameter đã decode, nếu route có parameter. |
| `authContext` | Context do authorization handler trả về khi route yêu cầu xác thực; nếu route không yêu cầu thì không có giá trị. |

Route khai báo `authRequired: true` để dùng cổng xác thực chung. Route handler có thể nhận `authContext` qua tham số thứ tư. Dispatcher không tự gắn thông tin xác thực vào `req`.

### 7.2. Body parsing

Body parser thuộc `Dispatcher`, không thuộc module. Parser hiện chỉ chạy với route method `POST`, `PUT` và `PATCH`:

- `Content-Type` phải chứa `application/json`; nếu thiếu hoặc không phù hợp, trả lỗi `UNSUPPORTED_MEDIA_TYPE`.
- Body được đọc theo stream và giới hạn ở 1 MiB. Vượt giới hạn trả `OVER_SIZE_REQUEST_BODY`.
- Body rỗng được chuyển thành `null`.
- JSON không parse được trả `INVALID_JSON_FORMAT`.
- Lỗi đọc stream không thuộc `ApiError` được chuyển thành `BAD_REQUEST`.
- Kết quả `JSON.parse()` vẫn có kiểu `unknown`; parser không kiểm tra schema nghiệp vụ.

Module cần kiểm tra type và nội dung trước khi sử dụng body. Việc ép kiểu TypeScript ở handler không tạo validation runtime.

### 7.3. Truy cập database

`Database` cung cấp pool và hai kiểu thao tác chính:

- `query(sql, values)` gọi `pool.query()` và trả kết quả từ MariaDB.
- `withConnection(callback)` mượn một `PoolConnection`, chạy callback rồi luôn gọi `release()` trong `finally`.
- `withConnection(sql, values)` là overload để chạy SQL trên connection được mượn; connection vẫn được release trong `finally`.
- `close()` kết thúc pool bằng `pool.end()`.

Các giá trị query nên truyền qua tham số `values` như ở authorization và user storage để không ghép dữ liệu request trực tiếp vào câu SQL. Việc module nào sở hữu hay nhận `Database` phải được đọc theo wiring trong source: app cấp instance cho authorization, trong khi một số service module hiện khởi tạo instance riêng ở phạm vi file.

### 7.4. Kết quả handler

Handler trả `HttpResponse` có `data`, với `message` và `statusCode` tùy chọn. Dispatcher gửi dữ liệu đó qua `sendSuccess()`; helper bọc dữ liệu thành JSON và thêm timestamp. Hạ tầng hiện gọi `sendSuccess()` cho mọi kết quả handler bình thường, kể cả kết quả có `statusCode` khác 2xx. Vì vậy module nên ném `ApiError` khi muốn đi theo luồng lỗi; chỉ đặt một status code lỗi trong object kết quả không chuyển response sang envelope lỗi.

## 8. MariaDB và vòng đời connection

`Database` dùng package `mariadb` để tạo connection pool. Cấu hình được đọc từ `db.config.ts`:

| Biến môi trường | Mặc định trong source |
| --- | --- |
| `DB_HOST` | `localhost` |
| `DB_PORT` | `3306` |
| `DB_USER` | `root` |
| `DB_PASSWORD` | Chuỗi rỗng |
| `DB_NAME` | `db_medicare` |
| `connectionLimit` | `10` |
| `acquireTimeout` | `10000` ms |

`DB_PORT` được chuyển bằng `Number()`; source không có bước kiểm tra cấu hình sau chuyển đổi. Các giá trị mặc định trong bảng là giá trị code dùng khi biến môi trường vắng mặt, không phải hướng dẫn cấu hình cho môi trường triển khai.

Mỗi lần gọi `new Database()` tạo một pool riêng. Trong luồng khởi động chuẩn, `app.ts` tạo một instance cho authorization; các service-level instance trong module được tạo khi file tương ứng được import. Do đó process có thể sở hữu nhiều pool độc lập. `Database.close()` tồn tại nhưng `startServer()` hiện không đăng ký graceful shutdown để gọi hàm này.

Các truy vấn authorization và user storage dùng instance được app truyền vào. Những service module khởi tạo database riêng không chia sẻ pool đó. Vì thế số pool, cách quản lý lỗi và điểm đóng pool phụ thuộc vào nơi khởi tạo instance.

## 9. Lỗi, response và logging

### 9.1. Xử lý lỗi

`ApiError` mang một `ErrorCode`. `Dispatcher.handleError()` chỉ dùng code nếu đó là key có trong `errorMap`; mọi lỗi khác được đổi thành `INTERNAL_SERVER_ERROR`. `errorMap` cung cấp HTTP status cùng message cho helper gửi lỗi. Các nhóm lỗi hiện có gồm route/method, body parsing, database/service availability, token/user và header.

`sendError()` tạo JSON error response. `sendSuccess()` tạo JSON success response. Cả hai đi qua `sendJson()`, đặt `Content-Type: application/json; charset=utf-8`, ghi status rồi stringify body. Nếu headers đã được gửi, helper gọi `res.destroy()` thay vì cố ghi response thứ hai.

Tài liệu này không liệt kê đầy đủ mã lỗi hay gắn chúng với từng endpoint. Nguồn hiện hành của mapping là `server/src/shared/responseHepler/error/error.map.ts`.

### 9.2. Logging quan sát được

`Dispatcher` gọi `console.log(result)` trước khi gửi success response. Kết quả `result` có thể chứa dữ liệu trả về cho client; trong trường hợp module trả bearer token, giá trị token có thể xuất hiện trong log stdout. Một service module cũng gọi `console.error()` khi bắt lỗi. Source không có lớp logging tập trung, correlation ID, cấu trúc log thống nhất hay cơ chế che dữ liệu nhạy cảm.

## 10. Bản đồ source theo ranh giới kiến trúc

| Vị trí | Vai trò |
| --- | --- |
| `server/src/main.ts` | Entry point, gọi `startServer()`. |
| `server/src/app.ts` | Composition root; tạo database cho authorization, route map, Dispatcher và HTTP listener. |
| `server/src/routes/index.ts` | Đăng ký route group từ module và ghép prefix. |
| `server/src/routes/types/route.type.ts` | Định nghĩa route, handler, params, response và auth context. |
| `server/src/infrastructure/http/Dispatcher.ts` | Điều phối request, xác thực theo cờ route, parse body, gọi handler và phát response. |
| `server/src/infrastructure/http/routeMatcher.ts` | Chuẩn hóa path và chọn route. |
| `server/src/infrastructure/http/Authorization.ts` | Tạo authorization handler và xác thực bearer token qua session/user storage. |
| `server/src/infrastructure/http/index.ts` | Export Dispatcher cho app composition. |
| `server/src/infrastructure/database/db.ts` | MariaDB pool, query, mượn/trả connection và đóng pool. |
| `server/src/infrastructure/database/db.config.ts` | Cấu hình pool từ environment và giá trị mặc định. |
| `server/src/infrastructure/database/user.storage.ts` | Truy vấn user theo id qua database abstraction được truyền vào. |
| `server/src/shared/responseHepler/` | `ApiError`, error map và helper serialize JSON response. |
| `server/src/modules/<module>/` | Route factory cùng controller/service của từng module; cách sử dụng database hiện chưa đồng nhất giữa các module. |

## 11. Hiện trạng và giới hạn cần biết

Các điểm dưới đây ảnh hưởng tới cách đọc kiến trúc và vận hành code hiện tại:

1. **Xác thực dựa vào database ở mỗi route được bảo vệ.** Đây không phải JWT verification. Kết quả kiểm tra phụ thuộc khả năng truy vấn session và user trong MariaDB.
2. **`user_id` đến từ client nhưng được đối chiếu với session.** Header một mình không đủ để xác thực; token/session vẫn phải hợp lệ và user phải tồn tại.
3. **Route không bật `authRequired` bỏ qua authorization.** Không có middleware global bắt buộc toàn bộ request phải xác thực.
4. **Module và app có thể tạo pool độc lập.** App composition truyền một database cho authorization, nhưng service module hiện có instance riêng. Việc đóng pool cũng chưa được nối vào shutdown lifecycle.
5. **Body không được kiểm tra schema chung.** Dispatcher parse JSON syntax; module phải tự kiểm tra shape và giá trị.
6. **Kết quả handler luôn đi qua success helper nếu handler không ném lỗi.** Một status code như `401` trong `HttpResponse` vẫn được serialize bằng success envelope.
7. **Kết quả handler được log trực tiếp.** Dữ liệu nhạy cảm trong `result` có thể bị ghi vào stdout.
8. **Không thấy graceful shutdown trong source server.** `Database.close()` chưa được gọi khi tiến trình dừng bình thường.
9. **Không thấy cấu hình TLS, CORS, rate limiting, request timeout, metrics hoặc tracing trong `server/src/`.** Những chức năng này có thể được cung cấp ở lớp triển khai bên ngoài, nhưng source hiện tại không mô tả chúng.

Các mục trên mô tả phạm vi quan sát được trong source, không kết luận rằng hệ thống bên ngoài không có lớp bảo vệ tương ứng.

## 12. Thuật ngữ

| Thuật ngữ | Nghĩa trong tài liệu |
| --- | --- |
| Route group | Tập route có chung prefix, được lưu trong route registry. |
| Route definition | Khai báo method, path, handler và cờ xác thực của một route. |
| Dispatcher | Thành phần HTTP điều phối request từ lúc nhận tới lúc gửi response. |
| Module | Đơn vị route/controller/service xử lý một phần nghiệp vụ; tên cụ thể được lược khỏi sơ đồ. |
| Authorization handler | Hàm hạ tầng được Dispatcher gọi với request cần xác thực. |
| Opaque token | Chuỗi bearer không chứa claims JWT có thể đọc; source xác minh nó bằng session lưu trong database. |
| AuthContext | Dữ liệu định danh mà authorization handler trả cho handler sau khi xác thực thành công. |
| Connection pool | Tập kết nối MariaDB do một instance `Database` quản lý. |
