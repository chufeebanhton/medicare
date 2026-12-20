# MediCare Server Design Specification
> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-20 | **Chủ sở hữu:** Chưa xác định

## Document control

| Thuộc tính | Giá trị |
|---|---|
| Phạm vi tài liệu | Backend server trong `server/` |
| Cơ sở mô tả hiện trạng | Source code, package scripts và tests trong repository tại ngày cập nhật |
| Trạng thái phê duyệt | Chưa được Backend owner xác nhận |
| Quy ước đọc | **Current** = đã thấy trong code; **Target** = hướng thiết kế đề xuất; **Open** = cần quyết định trước khi coi là contract |

> Tài liệu này chưa thể coi là contract API hay thiết kế đã được phê duyệt. `docs/` được `AGENTS.md` dẫn tới không có trong checkout hiện tại; endpoint, response contract, auth mechanism và naming convention chính thức vì vậy chưa thể đối chiếu. Những đề xuất bên dưới được đánh dấu rõ để không nhầm với chức năng đang chạy.

## 1. Introduction

### 1.1 Purpose

Tài liệu mô tả thiết kế backend MediCare, gồm kiến trúc server hiện tại, trách nhiệm các lớp, luồng request, persistence, API, security, testing và deployment. Tài liệu cũng ghi lại khoảng cách giữa code hiện có và backend cần có cho luồng đặt lịch.

### 1.2 Scope

Phạm vi là package độc lập `server/`: Node.js HTTP server, module registry, HTTP dispatcher, MariaDB access, response/error helpers và test server.

Luồng sản phẩm dự kiến theo context dự án là:

```text
Login → Doctor List → Choose Doctor → Choose Available Slot → Confirm
```

Trong source hiện tại, chỉ có health check module. Auth, user, doctor, schedule và appointment chưa được triển khai trong server. Các thiết kế cho chúng dưới đây là ranh giới và nguyên tắc mục tiêu; endpoint/schema cụ thể cần được phê duyệt riêng.

### 1.3 Goals

- Giữ một server deployable duy nhất, chia code theo module nghiệp vụ.
- Tách giao thức HTTP, luật nghiệp vụ và truy cập dữ liệu để mỗi phần có thể kiểm tra độc lập.
- Làm rõ response/error behavior và dependency wiring.
- Đặt nền tảng cho việc đặt lịch có kiểm soát xung đột và transaction.
- Không biến phần chưa triển khai thành cam kết API hoặc schema.

### 1.4 Intended audience

Backend developers, frontend developers tích hợp API, QA, người review kiến trúc và thành viên cần hiểu luồng request.

### 1.5 Out of scope

- Frontend UI và thiết kế giao diện.
- Quy trình vận hành production cụ thể, vì chưa có platform/deployment config trong server package.
- Chốt thay Backend owner các endpoint, error code, auth protocol, schema hoặc quy tắc nghiệp vụ còn thiếu.

## 2. Technology Stack

### 2.1 Current stack

| Thành phần | Hiện trạng trong package |
|---|---|
| Runtime | Node.js; version runtime không được pin trong `package.json` |
| Language | TypeScript `^5.9.3` |
| HTTP server | Node built-in `node:http`; không dùng web framework |
| Database | MariaDB, package `mariadb` `^3.5.6` |
| Development runner | `tsx` `^4.20.0` |
| Test runner | Vitest `^5.1.2` |
| Node typings | `@types/node` `^22.20.8` |
| Build/typecheck | TypeScript compiler (`tsc`) |
| Environment loading | Node `--env-file` trong `watch` và `start` scripts |

`vite` cũng xuất hiện trong devDependencies của server package, nhưng source server được chạy bằng `tsx`/Node và hiện không sử dụng Vite trong server scripts.

### 2.2 Runtime constraints

- Không dùng framework HTTP; HTTP semantics được xử lý qua `node:http`.
- Không thêm validation framework theo team rules; validation mục tiêu là hàm hand-written trong `schemas/`.
- Dữ liệu Sprint 1 theo project instructions là in-memory qua repository interfaces; database infrastructure hiện có trong code phục vụ MariaDB health check và là nền tảng cho persistence tiếp theo.
- Port hiện được hard-code là `3000`; chỉ API prefix được cấu hình qua `API_PREFIX`.

### 2.3 Open technology decisions

- Chốt/pin Node.js runtime version và cung cấp `.nvmrc`, `engines` hoặc runtime manifest.
- Chốt cách cấu hình production secrets và deployment environment.
- Quyết định có giữ Vite trong server devDependencies hay không; việc này không ảnh hưởng server runtime hiện tại.

## 3. System Architecture

### 3.1 Architecture style

Server hiện được tổ chức theo **Modular Monolith**: một process/package, nhiều module theo domain, dùng chung HTTP và database infrastructure. Module được đăng ký tường minh; không tự quét thư mục và không tự kích hoạt bằng side effect.

Hiện tại chưa có DI container. Dependency injection được thực hiện thủ công bằng constructor và factory:

```text
app.ts (composition root)
  ├── Database
  ├── registerRoutes()
  │     └── HealthModule(database, apiPrefix)
  │           ├── DatabaseHealthRepository
  │           ├── Service
  │           ├── Controller
  │           └── Routes
  └── Dispatcher(route registry)
```

### 3.2 Request flow

```text
node:http request
  → Dispatcher
  → routeMatcher (method + full path + path params)
  → optional JSON body parsing
  → route handler
  → Controller
  → Service
  → Repository interface
  → infrastructure adapter
  → MariaDB or in-memory implementation
  → HttpResponse
  → sendSuccess / sendError
```

Route handler hiện nhận `(body, req, params?)`. Query string không được trích thành params; handler đọc qua `req.url` khi cần.

### 3.3 Dependency rules (target)

- `routes` chỉ khai báo HTTP method/path và kết nối handler tới controller.
- `controllers` chuyển input HTTP sang use case và chọn HTTP response/error.
- `services` chứa luật nghiệp vụ; không phụ thuộc `IncomingMessage`, `ServerResponse` hay SQL.
- `modules/<domain>/*.repository.ts` định nghĩa port/interface mà module cần.
- `infrastructure` triển khai repository bằng MariaDB hoặc adapter khác.
- `app.ts` là composition root cho dependency dùng chung; module factory ghép dependency cục bộ.
- Không để route/controller/service gọi SQL trực tiếp.

### 3.4 Module communication

Ưu tiên gọi service/repository interface qua dependency injection rõ ràng. Không dùng import side effects hoặc tự đăng ký toàn cục. Nếu một use case cần nhiều domain, composition root/module factory truyền các service/port cần thiết; tránh để module phụ thuộc trực tiếp vào implementation infrastructure của domain khác.

## 4. Project Structure

### 4.1 Current structure

```text
server/
├── src/
│   ├── main.ts
│   ├── app.ts
│   ├── routes/
│   │   ├── index.ts
│   │   └── types/route.type.ts
│   ├── modules/
│   │   ├── index.ts
│   │   └── health/
│   │       ├── health.module.ts
│   │       ├── health.route.ts
│   │       ├── health.controller.ts
│   │       ├── health.service.ts
│   │       └── health.repository.ts
│   ├── infrastructure/
│   │   ├── http/
│   │   │   ├── Dispatcher.ts
│   │   │   ├── routeMatcher.ts
│   │   │   ├── index.ts
│   │   │   └── types/response.type.ts
│   │   └── database/
│   │       ├── db.ts
│   │       ├── db.config.ts
│   │       ├── index.ts
│   │       └── health.repository.ts
│   └── shared/responseHepler/
│       ├── index.ts
│       ├── error/
│       │   ├── api.error.ts
│       │   └── error.map.ts
│       └── sendJson/
│           ├── api.json.ts
│           └── write.json.ts
├── tests/
│   ├── dispatcher.routes.test.ts
│   └── health.integration.test.ts
├── doc/
└── package.json
```

### 4.2 File and folder responsibilities

| Path | Trách nhiệm |
|---|---|
| `src/main.ts` | Entry point; gọi `startServer()` |
| `src/app.ts` | Composition root; tạo database, route registry, Dispatcher và `node:http` server |
| `src/routes/index.ts` | Danh sách module được bật, API prefix và registry `Map` |
| `src/routes/types/route.type.ts` | HTTP method, route group, route handler, params và internal response types |
| `src/modules/index.ts` | Barrel export các module |
| `src/modules/<domain>/` | Factory, route, controller, service, repository interface theo domain |
| `src/infrastructure/http/Dispatcher.ts` | Điều phối request, body parsing, handler invocation và response/error dispatch |
| `src/infrastructure/http/routeMatcher.ts` | Chuẩn hóa path, so khớp route tĩnh/động, trích path params |
| `src/infrastructure/database/` | MariaDB pool/configuration và repository adapters |
| `src/shared/responseHepler/` | JSON success/error envelope, `ApiError` và error map |
| `tests/` | Unit và integration tests của server |
| `doc/` | Tài liệu thiết kế server |

`infrastructure/http/types/response.type.ts` và `routes/types/route.type.ts` hiện cùng khai báo một `HttpResponse` tương tự nhau. Nguồn chuẩn cần được thống nhất trước khi nhiều module phụ thuộc vào cả hai.

### 4.3 Target module layout

Khi các domain được triển khai, mỗi module nên có cấu trúc nhất quán theo nhu cầu thực tế:

```text
modules/<domain>/
├── <domain>.module.ts
├── <domain>.route.ts
├── <domain>.controller.ts
├── <domain>.service.ts
├── <domain>.repository.ts
└── schemas/                 # hand-written validation/transformation
```

Không bắt buộc tạo file/layer rỗng nếu domain chưa có trách nhiệm tương ứng.

## 5. Core Infrastructure Design

### 5.1 HTTP Dispatcher and route matcher

`Dispatcher.distributing()` là entry point cho mỗi request. Nó gọi chuỗi điều phối và chuyển exception sang `handleError()`.

**Route matching hiện hỗ trợ:**

- So khớp HTTP method và toàn bộ path sau chuẩn hóa.
- Path parameter theo dạng `:name`, segment đơn; ví dụ `/doctors/:doctorId`.
- Decode giá trị path parameter trước khi truyền handler.
- Ưu tiên route có nhiều segment tĩnh hơn route động khi cùng khớp.
- Bỏ qua query string trong route matching; query được đọc từ `req.url`.

**Giới hạn hiện tại:** chưa có wildcard, optional params, regex routes hay method override.

Body JSON được đọc cho `POST`, `PUT`, `PATCH`, giới hạn `1 MiB`. `Content-Type` phải chứa `application/json`. Body rỗng thành `null`. JSON parsing không phải schema validation; validation nghiệp vụ phải nằm ở schema/controller/service phù hợp.

`authRequired` hiện chưa được thực thi. Không được xem flag này là lớp bảo vệ endpoint.

### 5.2 Database

`Database` tạo MariaDB pool bằng package `mariadb`. Cấu hình mặc định:

| Environment variable | Default |
|---|---|
| `DB_HOST` | `localhost` |
| `DB_PORT` | `3306` |
| `DB_USER` | `root` |
| `DB_PASSWORD` | empty string |
| `DB_NAME` | `db_medicare` |

Pool có `connectionLimit: 10`, `acquireTimeout: 10000`. `healthCheck()` mượn connection, ping và release; `query<T>()` gửi SQL kèm bind values; `close()` đóng pool.

Hiện app chỉ yêu cầu `healthCheck()` từ database dependency để có thể inject stub khi test. `startServer()` chưa quản lý graceful shutdown để gọi `Database.close()`.

### 5.3 Error handling

`ApiError` mang một key trong `errorMap`. Dispatcher dùng HTTP status/message đã map; exception lạ được chuyển thành `INTERNAL_SERVER_ERROR`.

Các error keys/status hiện tại:

| Error key | HTTP status |
|---|---:|
| `METHOD_NOT_ALLOWED` | 405 |
| `ROUTE_NOT_FOUND` | 404 |
| `UNSUPPORTED_MEDIA_TYPE` | 415 |
| `OVER_SIZE_REQUEST_BODY` | 413 |
| `INVALID_JSON_FORMAT` | 400 |
| `BAD_REQUEST` | 400 |
| `SERVICE_UNAVAILABLE` | 503 |
| `INTERNAL_SERVER_ERROR` | 500 |

Một số message trong `errorMap` còn lỗi đánh máy/chưa thống nhất. Không sửa code/client contract chỉ dựa trên tài liệu này; cần xác nhận API owner.

### 5.4 Response handler

Success envelope hiện tại:

```json
{
  "status": "success",
  "message": "Success",
  "data": {},
  "meta": { "timestamp": "ISO-8601" }
}
```

Error envelope hiện tại:

```json
{
  "status": "error",
  "message": "Human-readable message",
  "error": { "code": "ROUTE_NOT_FOUND" },
  "meta": { "timestamp": "ISO-8601" }
}
```

`sendJson()` serialize body, đặt `Content-Type: application/json; charset=utf-8`, và ghi HTTP status. Đây là hành vi code hiện tại; BE handoff vắng mặt nên chưa xác nhận là API contract cuối.

## 6. Module Design

### 6.1 Current module: Health

Health controller → service → repository → database ping. Database sẵn sàng trả 200; không sẵn sàng trả 503. Module health phục vụ kiểm tra trạng thái server/dependency, không phải domain đặt lịch.

Trong working tree tại thời điểm viết, `health.route.ts` đang khai báo path thử nghiệm `/check/:doctorId/appointments/:appointmentId/a/:aId/b/:bId`, và controller nhận/log params. Đây là route dùng thử khả năng path parameter, không phải endpoint health contract đã được xác nhận. `health.integration.test.ts` vẫn gọi `/api/v1/health/check`, nên route và integration test hiện không đồng bộ.

### 6.2 Target domain boundaries

Các module dưới đây là phân chia trách nhiệm mục tiêu; hiện chưa có trong `src/modules/`.

| Module | Trách nhiệm dự kiến | Chưa được định nghĩa trong source |
|---|---|---|
| Auth | Đăng nhập, xác minh credential, phát/kiểm tra access token, logout/revoke nếu được chọn | Token format, expiry, refresh/logout semantics, error contract |
| User | Hồ sơ và thông tin tài khoản người dùng/patient | Role model, trường dữ liệu, quyền cập nhật, trạng thái tài khoản |
| Doctor | Danh sách/chi tiết bác sĩ và thông tin hiển thị | Search/filter/sort, ownership của profile, field contract |
| Schedule | Khung giờ làm việc và các slot có thể đặt | Timezone, recurrence, slot generation, capacity, trạng thái slot |
| Appointment | Xác nhận, xem và hủy lịch theo rule được duyệt | Booking state machine, cancellation policy, idempotency, concurrency rule |

Mỗi module áp dụng flow route → controller → service → repository interface. Factory module tự lắp các thành phần và trả `RouteGroup`; `src/routes/index.ts` đăng ký factory tường minh.

### 6.3 Cross-module booking flow (target)

Luồng nghiệp vụ mục tiêu cần bảo đảm các bước: xác thực user → đọc doctor/schedule → kiểm tra slot → tạo appointment. Quy tắc quan trọng là hai request đồng thời không được vượt capacity của slot. Việc kiểm tra và ghi appointment phải được thiết kế cùng transaction/locking strategy sau khi schema và capacity rule được chốt.

Không nên để frontend là bên duy nhất ngăn đặt trùng; invariant booking phải được enforce ở server/database.

## 7. Database Design

### 7.1 Current state

Server tạo MariaDB pool nhưng chưa có migrations, DDL, schema file hoặc repository nghiệp vụ trong source. `Database.query()` là primitive truy vấn chung; chưa có transaction API. Vì vậy hiện chưa có ERD vật lý nào có thể xác nhận từ code.

### 7.2 Conceptual ERD proposal (not approved)

Sơ đồ dưới đây chỉ thể hiện entity candidates suy ra từ flow đặt lịch. Nó **không** xác định cột, khóa, cardinality, deletion policy hay capacity semantics; cần được đối chiếu với requirements và BE owner trước khi tạo schema.

```mermaid
erDiagram
    USER ||--o{ APPOINTMENT : requests
    DOCTOR ||--o{ SCHEDULE_SLOT : offers
    SCHEDULE_SLOT ||--o{ APPOINTMENT : receives
```

Entity candidates:

| Entity candidate | Vai trò | Quyết định còn thiếu |
|---|---|---|
| `USER` | Chủ tài khoản/người đặt | Patient profile có cùng bảng hay tách; roles và uniqueness |
| `DOCTOR` | Bác sĩ được chọn | Liên kết với USER hay identity riêng; profile fields |
| `SCHEDULE_SLOT` | Thời điểm có thể đặt | Sinh từ recurring schedule hay lưu từng slot; capacity và timezone |
| `APPOINTMENT` | Lệnh đặt lịch và trạng thái | State machine, unique constraints, cancellation/history |

Quan hệ vẽ trong ERD là giả thuyết tối thiểu cho luồng sản phẩm, không phải schema đã duyệt. Đặc biệt `SCHEDULE_SLOT → APPOINTMENT` có thể là 1:N nếu slot có capacity lớn hơn 1, hoặc 1:1 nếu chỉ một booking; phải chốt trước khi thiết kế constraint.

### 7.3 Repository and SQL boundary

- Domain repository interface nằm trong module sở hữu use case.
- Adapter MariaDB nằm dưới `infrastructure/database/` hoặc cấu trúc database adapter thống nhất.
- Bind values cho dữ liệu ngoài; không nối chuỗi input vào SQL.
- Repository trả domain data/primitive cần thiết, không trả HTTP response.
- Kiểu generic `query<T>()` không validate kết quả runtime; adapter cần map/kiểm tra dữ liệu có chủ đích.

### 7.4 Transaction and booking integrity (target)

Appointment confirmation là operation nhiều bước: kiểm tra slot còn chỗ và ghi booking. Các bước phải atomic để tránh race condition. Thiết kế implementation cần chọn transaction isolation/locking hoặc conditional update/unique constraint phù hợp với capacity model. Hiện `Database` chưa cung cấp helper transaction; không được xem nhiều lần gọi `pool.query()` riêng lẻ là atomic.

Trước khi triển khai, cần xác định:

- Capacity của một slot và quy tắc decrement/reservation.
- Cách xử lý hai request đồng thời.
- Idempotency khi client retry confirmation.
- Transaction boundary, rollback và retry policy.
- Migration strategy và seed/mock data strategy.

## 8. API Design

### 8.1 Current endpoint

| Method | Path mặc định | Mục đích | Trạng thái |
|---|---|---|---|
| `GET` | `/api/v1/health/check/:doctorId/appointments/:appointmentId/a/:aId/b/:bId` | Route thử nghiệm path params trong working tree; business handler vẫn kiểm tra health | Experimental; không phải API contract |

### 8.2 Contract rules visible in current code

- API prefix mặc định `/api/v1`, override qua `API_PREFIX`.
- Route gồm group prefix và path tương đối.
- Dynamic path segment dùng `:name`, một segment/parameter; query string được handler tự đọc từ request.
- `POST`, `PUT`, `PATCH` parse JSON tối đa 1 MiB; body cần `Content-Type: application/json`.
- Dispatcher chưa chạy schema validation tự động.
- Success/error envelope như mô tả tại mục 5.4.

### 8.3 Proposed endpoint inventory (requires API owner approval)

Các capability bên dưới xuất phát từ product flow nhưng không có endpoint contract trong checkout. Không dùng bảng này làm căn cứ triển khai client/server cho đến khi method, path, fields, status và error codes được Backend owner phê duyệt.

| Capability | Contract cần xác định |
|---|---|
| Login | Method/path, request credential fields, token/session response, credential failure status |
| Doctor list/detail | Filtering/search/pagination, public fields, not-found behavior |
| Available slots | Date/timezone format, slot state/capacity visibility |
| Confirm appointment | Request identity/slot fields, duplicate/capacity conflict response, idempotency |
| User appointment list/detail/cancel | Ownership rules, state transitions, cancellation policy |

Không tự tạo endpoint hoặc error code từ capability name. Hãy lấy contract từ BE handoff/decision log khi có trong checkout.

### 8.4 Validation and transformation (target)

Validation được viết thủ công, nhỏ và gần module trong `schemas/` theo team convention. Schema boundary nên:

1. Xác nhận input là object đúng kiểu.
2. Chọn các field cho phép; từ chối hoặc bỏ field không hỗ trợ theo contract.
3. Kiểm tra required fields, string/number/date ranges và enum.
4. Chuyển kiểu có chủ đích; path params/query params vốn là string.
5. Trả lỗi theo error code đã duyệt; không tự thêm code mới khi chưa có quyết định.

Dispatcher chỉ làm transport parsing, không thay validation nghiệp vụ.

## 9. Security Design

### 9.1 Current state

- `RouteDefinition.authRequired` có thể được khai báo nhưng Dispatcher chưa enforce.
- Chưa có Auth module, token generation/verification hoặc Authorization policy.
- Chưa có user credentials/password storage hay password hashing trong server source.
- Do đó hiện chưa được coi là có endpoint được bảo vệ bằng authentication.

### 9.2 Authentication and authorization target

Thiết kế mục tiêu cần tách:

- **Authentication:** xác định caller là ai; middleware/guard xác thực credential/access token trước handler.
- **Authorization:** kiểm tra caller có quyền thực hiện thao tác với resource cụ thể hay không; đặt gần use case/service để enforce ownership và role rules.
- `authRequired` cần được nối với cơ chế thực thi thật hoặc thay bằng route policy type có ý nghĩa; chỉ có boolean mà không có guard không phải security control.

### 9.3 Access token design proposal

Phần này ghi thiết kế auth dựa trên phần ERD `users` và `sessions` do người dùng cung cấp. HS256, thời hạn 2 ngày, kiểm tra session theo `authRequired`, và mapping lỗi từ `error.map.ts` đã được chốt và triển khai. Các mục còn mở được liệt kê ở cuối; tài liệu vẫn là DRAFT cho đến khi Backend owner duyệt.

#### 9.3.1 ERD implications

ERD cho thấy:

- `users.id` là `INT` và là danh tính người dùng phù hợp để đặt vào JWT claim `sub`.
- `sessions.id` là `CHAR(64)`, `sessions.user_id` tham chiếu `users.id`, và session có `created_at` cùng `expires_at`.
- Xóa user sẽ cascade xóa session. Bảng chưa có `revoked_at`, `refresh_token`, hoặc cột lưu JWT.

Thiết kế dùng `sessions` làm trạng thái server-side của lần đăng nhập. JWT giữ `sid` tham chiếu `sessions.id`; server kiểm tra session còn tồn tại và chưa hết hạn trên mỗi request được bảo vệ. Xóa session sẽ thu hồi tất cả access token gắn với session đó. Không lưu raw JWT trong database. `sessions.id` nên được tạo bằng bộ sinh ngẫu nhiên mật mã, với 32 byte ngẫu nhiên mã hóa hex để vừa `CHAR(64)`.

#### 9.3.2 Token format and claims

Đã chốt dùng JWT ký HMAC SHA-256 (`HS256`). Header phải có `typ: "JWT"`; verifier chỉ chấp nhận `HS256`, từ chối `none` và mọi thuật toán khác. Signing secret được đọc từ `JWT_ACCESS_TOKEN_SECRET`, issuer từ `JWT_ISSUER`, audience từ `JWT_AUDIENCE`; cả ba cấu hình phải có khi route auth được gọi. Secret phải là giá trị ngẫu nhiên tối thiểu 32 byte, không lưu trong source hoặc log. RFC 8725 yêu cầu giới hạn thuật toán được chấp nhận và không dùng một key với nhiều thuật toán ([mục 3.1](https://www.rfc-editor.org/rfc/rfc8725.html#section-3.1)).

Payload tối thiểu:

| Claim | Giá trị / quy tắc |
|---|---|
| `iss` | Issuer cố định do server cấu hình; phải khớp khi xác minh |
| `aud` | Audience của API MediCare; phải khớp khi xác minh |
| `sub` | `users.id`, biểu diễn thành chuỗi |
| `sid` | ID của bản ghi `sessions` liên kết với user; claim riêng của ứng dụng |
| `iat` | Thời điểm phát hành theo NumericDate |
| `exp` | Hạn token; bắt buộc phải ở tương lai, tối đa 2 ngày sau `iat`; request cũng phải có session còn hiệu lực |
| `jti` | ID ngẫu nhiên của token, hữu ích cho truy vết; thu hồi theo session vẫn dựa vào `sid` |

Không đưa `phone`, `email`, `full_name`, `dob`, `gender`, `password_hash` hoặc dữ liệu y tế vào payload. Payload JWT chỉ được mã hóa dạng Base64URL, không được mã hóa để giữ bí mật. Không đưa `role` vào access token ở baseline này; nơi cần phân quyền phải lấy role hiện hành từ dữ liệu user, tránh dùng role cũ sau khi quyền thay đổi.

Thời hạn access token đã được chốt là **2 ngày**. Verifier từ chối token có `exp - iat` dài hơn 2 ngày. Mỗi request có `authRequired: true` phải thỏa cả JWT `exp` lẫn session còn hạn; vì vậy quyền truy cập hết hiệu lực khi điều kiện nào đến trước. Session bị xóa cũng chặn request đó. Cơ chế gia hạn/refresh vẫn chưa được chốt.

#### 9.3.3 Request verification flow

Client gửi token qua `Authorization: Bearer <token>` trên HTTPS. Bearer token có thể được sử dụng bởi bất kỳ ai đang giữ nó, nên phải bảo vệ token khỏi rò rỉ ([OWASP OAuth 2.0 Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/OAuth2_Cheat_Sheet.html)). Trước khi gọi handler của route có `authRequired: true`, auth guard/verifier cần:

1. Yêu cầu đúng một Bearer token, kiểm tra cấu trúc compact JWT và kích thước đầu vào hợp lý.
2. Xác minh chữ ký bằng key được cấu hình và chỉ bằng `HS256`; không tin thuật toán do token tự khai báo.
3. Kiểm tra `iss`, `aud`, `sub`, `sid`, `iat`, `exp`; từ chối claim thiếu/sai kiểu, token chưa đến hạn (`nbf` nếu có), hoặc đã hết hạn. So sánh thời gian theo UTC/NumericDate, chỉ cho phép clock skew nhỏ nếu được cấu hình. RFC 7519 định nghĩa ý nghĩa của các registered claims và quy tắc thời điểm `exp` ([mục 4.1](https://www.rfc-editor.org/rfc/rfc7519.html#section-4.1)).
4. Tra user theo `sub`, sau đó tra session theo `sid`; yêu cầu user tồn tại, session tồn tại, `session.user_id` khớp `sub`, và `sessions.expires_at` còn hiệu lực. Session/user lookup chỉ chạy trên route `authRequired: true`. Lỗi query dùng `DB_QUERY_FAIL`.
5. Chỉ sau khi mọi bước thành công mới chuyển danh tính đã xác minh (`userId`, `sessionId`, `tokenId`) sang handler qua `authContext`. Không để handler dùng payload chưa xác minh.

Logout/revoke trong mô hình này là xóa session. Việc kiểm tra session mỗi request cho phép thu hồi ngay; nếu sau này thêm cache, cần chốt rõ độ trễ thu hồi. Chưa thiết kế refresh token vì ERD không thể hiện refresh token hay endpoint/lifecycle tương ứng.

#### 9.3.4 Errors and implementation boundary

Guard dùng các mã lỗi trong `errorMap` theo nguyên nhân: thiếu Authorization header → `UNAUTHORIZED`; token malformed, signature/claims sai, session không tồn tại hoặc không khớp user → `INVALID_TOKEN`; token/session hết hạn → `TOKEN_EXPIRED`; user trong `sub` không tồn tại → `UNAUTHORIZED_USER`; lỗi query → `DB_QUERY_FAIL`. Không ánh xạ lỗi database thành token sai. Nội dung/mã lỗi trả client lấy từ `errorMap`.

`AccessTokenVerifier.verifyRequest(req)` đọc header, xác minh token và claims, kiểm tra user/session, rồi trả `userId`, `sessionId`, `tokenId`. Dispatcher chỉ gọi verifier khi route có `authRequired: true` và truyền danh tính vào handler qua `authContext`. Tên file/hàm cần đối chiếu `docs/05_Operations/naming-conventions.md`, hiện không có trong checkout.

JWT parsing và HMAC verification nằm trong `infrastructure/auth/AccessTokenVerifier.ts`, dùng `node:crypto`; không đặt crypto logic trong `Dispatcher` và không thêm dependency. Bất kỳ triển khai nào cũng cần kiểm thử signature, algorithm allowlist, issuer/audience, expiry, malformed token, session mismatch, session expiry, revoke và lỗi database.

#### 9.3.5 Remaining decisions

- Quy ước timezone cho `sessions.expires_at` và clock skew (verifier hiện không cho clock skew).
- Thời hạn session và có/không refresh token.
- Cách xoay signing secret; hiện đổi secret làm token đang phát hành mất hiệu lực.
- Naming convention chính thức vẫn cần đối chiếu khi tài liệu được khôi phục.

### 9.4 Password hashing decision

Chưa có password implementation. Trước khi lưu credential, phải chốt password hashing algorithm, parameters, salt format, migration/versioning và comparison behavior. Team rules cho phép `node:crypto`; `scrypt` là một ứng viên built-in cần security review/approval, không phải quyết định đã được duyệt trong tài liệu này. Không lưu plaintext password hoặc reversible encryption thay hashing.

### 9.5 Security controls required before production

- Không commit `.env` hoặc secret; nạp secrets từ môi trường triển khai.
- Validate toàn bộ input ở server; escape/parameterize dữ liệu SQL.
- Không trả password/hash/token hoặc stack trace trong API response.
- Có rate limiting/brute-force policy cho login trước production (hiện chưa có).
- Có audit/log policy không ghi raw password, bearer token hay dữ liệu nhạy cảm.
- Xác định CORS, TLS termination, secure headers, backup/retention và incident handling theo deployment platform.
- Chốt authorization matrix cho patient/doctor/admin; không suy luận quyền từ frontend.

## 10. Testing & Deployment

### 10.1 Current scripts and coverage

| Command (run inside `server/`) | Tác dụng |
|---|---|
| `npm run watch` | Chạy `tsx watch --env-file=.env src/main.ts` |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Chạy Vitest |
| `npm run test:server` | Typecheck rồi chạy test |
| `npm run build` | Compile TypeScript |
| `npm start` | Chạy `dist/main.js` với `.env` |

Tests hiện có: route matcher unit tests và health HTTP integration tests. Chưa thấy server E2E suite riêng hoặc deployment manifest trong package.

### 10.2 Test strategy target

- **Unit:** route matcher, hand-written schemas, service business rules, state transitions, error mapping.
- **Repository integration:** SQL mapping, constraints, transaction rollback/concurrency với MariaDB test instance khi persistence module được triển khai.
- **HTTP integration:** route, body parser, success/error envelope, auth guard, ownership/authorization và status codes.
- **End-to-end:** client flow login → doctor list → choose slot → confirmation với test environment; tách khỏi unit job nếu cần browser runtime.
- **Concurrency:** test nhiều request đặt cùng slot để xác nhận capacity invariant ở database boundary.
- Test expected status/error codes phải lấy từ approved API contract.

### 10.3 Local/deployment configuration

Local server đọc `.env` qua Node `--env-file`. Database variables hiện gồm `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`; `API_PREFIX` tùy chọn. Không có secret mặc định an toàn cho production: các default trong `db.config.ts` chỉ thuận tiện local.

Deployment target, container image, health probes, migration runner, process manager, TLS termination, logging/metrics, backup và rollback procedure chưa được định nghĩa trong server package. Cần chọn platform rồi bổ sung deployment runbook riêng; không giả định local port/config là production setup.

## Decisions required before this document can be approved

| Decision | Người/nguồn cần xác nhận | Vì sao cần chốt |
|---|---|---|
| Sprint scope và thứ tự triển khai module | Product/Backend owner | Xác định module nào thuộc MVP |
| API endpoint/request/response/error contract | Backend owner (Nguyen theo `AGENTS.md`) | Client và server cần một contract duy nhất |
| Auth mechanism, access token lifecycle, role/ownership rules | Backend owner/security review | Không thể coi `authRequired` hiện tại là bảo vệ |
| Password hashing policy | Backend owner/security review | Quyết định lưu credential an toàn và có thể migrate |
| ERD, field types, uniqueness, deletion policy | Backend owner + product requirements | Source hiện không có schema/migrations |
| Slot capacity, timezone, booking concurrency/idempotency | Product + Backend owner | Bảo đảm không overbook và xử lý retry đúng |
| Migration/seed strategy | Backend owner | Chưa có DDL/migration tooling |
| Node version và deployment platform | Project/operations owner | Chưa có runtime pin/deployment configuration |
| Ownership/approval metadata của tài liệu | Backend owner | Chưa thể gán trạng thái APPROVED |

## Related server documentation

- [Current server architecture](../system_design.md)
- [Server reading guide](../server_guide.md)
- [Path parameter guide](../route_params_guide.md)
