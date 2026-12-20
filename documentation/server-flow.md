# MediCare Server: Luồng xử lý và bản đồ source

**Ngày đọc source:** 2026-12-21  
**Phạm vi:** `server/src/` hiện có trong workspace

Tài liệu này mô tả hành vi thể hiện trong source tại thời điểm đọc. Các mục “Hiện trạng cần chú ý” ghi lại điểm code đang làm hoặc khác với kiểu dữ liệu đã khai báo; đây không phải đề xuất sửa code.

## 1. Tổng quan

Server dùng `node:http`. `main.ts` khởi động HTTP server trên cổng `3000`; `app.ts` tạo route registry và Dispatcher. Mỗi request vào listener được chuyển cho Dispatcher để tìm route, parse body nếu cần, gọi handler và gửi JSON response.

```mermaid
flowchart TD
    Main[main.ts] --> Start[startServer trong app.ts]
    Start --> App[createApp]
    App --> Registry[registerRoutes]
    Registry --> HealthRoutes[health routes]
    Registry --> AuthRoutes[auth session routes]
    Registry --> Map[Map RouteGroup]
    App --> Dispatcher[Dispatcher]
    Map --> Dispatcher
    Start --> Listener[node:http listener :3000]
    Client[HTTP client] --> Listener
    Listener --> Dispatcher
    Dispatcher --> Matcher[findRoute]
    Matcher --> Handler[route handler]
    Handler --> Feature[controller / service]
    Feature --> DB[(MariaDB qua Database)]
    Handler --> Success[sendSuccess]
    Dispatcher --> Error[handleError → sendError]
```

`registerRoutes()` khai báo prefix `/api/v1/health` và `/api/v1/auth` theo giá trị mặc định của `API_PREFIX`. Nếu biến môi trường có giá trị khác, prefix đó được dùng thay `/api/v1`.

## 2. Khởi động server

```mermaid
sequenceDiagram
    participant Main as main.ts
    participant App as app.ts
    participant Routes as routes/index.ts
    participant Disp as Dispatcher
    participant HTTP as node:http

    Main->>App: startServer()
    App->>App: createApp()
    App->>Routes: registerRoutes()
    Routes-->>App: Map<string, RouteGroup>
    App->>Disp: new Dispatcher(routeMap)
    App-->>HTTP: trả RequestListener
    Main->>HTTP: createServer(listener)
    HTTP-->>Client: listen trên port 3000
```

Trong `createApp()`, một `Dispatcher` được tạo từ route map. `startServer()` đưa listener vào `createServer()` rồi gọi `listen(3000)`. `app.ts` không truyền `Database` vào route registry; các service hiện tự tạo database instance theo cách riêng.

## 3. Luồng xử lý một request

```mermaid
flowchart TD
    Request[IncomingMessage] --> Method[getMethod: uppercase method]
    Method --> Path[getPathname: lấy và normalize pathname]
    Path --> Match[findRoute: tìm method + full path]
    Match --> Found{Có route?}
    Found -- Không --> NotFound[ApiError ROUTE_NOT_FOUND]
    Found -- Có --> Auth{authRequired?}
    Auth --> AuthBlock[Khối auth hiện đang rỗng]
    AuthBlock --> HasBody{POST / PUT / PATCH?}
    HasBody -- Không --> NullBody[body = null]
    HasBody -- Có --> Parse[readBody: JSON, tối đa 1 MB]
    Parse --> Handler[Gọi handler body, req, params]
    NullBody --> Handler
    Handler --> Success[sendSuccess]
    NotFound --> Catch[handleError]
    Parse --> Catch
    Handler --> Catch
    Catch --> ErrorResponse[sendError theo errorMap]
```

Dispatcher thực hiện các bước:

1. `getMethod()` lấy HTTP method và chuyển thành chữ hoa. Nếu request không có method, nó ném `METHOD_NOT_ALLOWED`.
2. `getPathname()` lấy pathname từ URL rồi gọi `normalizePath()`.
3. `findRoute()` tìm route theo method và pathname đầy đủ.
4. Nếu không có route, Dispatcher ném `ROUTE_NOT_FOUND`.
5. Nếu tìm thấy route, Dispatcher xét `authRequired`; hiện thân nhánh `if` đang rỗng.
6. Với method route là `POST`, `PUT` hoặc `PATCH`, Dispatcher đọc body JSON; các method khác truyền `null` vào handler.
7. Handler được gọi với `(body, req, params)`. Kiểu `RouteHandler` còn khai báo `authContext` tham số thứ tư, nhưng Dispatcher hiện không truyền tham số này.
8. Kết quả handler được gửi bằng `sendSuccess()`.

Lỗi ném ra trong luồng được `distributing()` bắt. `handleError()` dùng key của `ApiError` nếu key có trong `errorMap`; các lỗi khác trở thành `INTERNAL_SERVER_ERROR`.

## 4. Route matching

`RouteGroup` gồm `prefix` và một mảng `router: RouteDefinition[]`. Mỗi route có method, path, handler và cờ `authRequired` tùy chọn.

`findRoute()` ghép prefix nhóm với path route, chuẩn hóa slash, rồi so từng segment. Segment bắt đầu bằng `:` là param động; giá trị request được URL decode và chuyển vào handler trong object `params`. Nếu nhiều route cùng khớp, route có nhiều segment cố định hơn được ưu tiên.

Các route được khai báo trong source:

| Nhóm | Method và path sau khi ghép prefix mặc định | `authRequired` |
|---|---|---:|
| Health | `GET /api/v1/health/check/:doctor/a/:a` | `true` |
| Session verify | `POST /api/v1/auth/session/verify` | `false` |
| Session create | `POST /api/v1/auth/session/create` | `false` |
| Session revoke | `POST /api/v1/auth/session/revoke` | `true` |

### Hiện trạng cần chú ý: shape của session route group

`RouteGroup.router` được khai báo là `RouteDefinition[]`. Health group gán trực tiếp kết quả `createHealthRoutes()`, đúng dạng mảng. Session group trong `routes/index.ts` đang gán `router: () => createSessionRouter()`, tức một function. `routeMatcher` duyệt `routeGroup.router` bằng `for...of`, nên function này không thể được duyệt như mảng. Với route map hiện tại, matcher sẽ gặp lỗi khi duyệt session group; Dispatcher bắt lỗi đó và trả lỗi nội bộ 500.

## 5. Health flow

Health route nằm trong `modules/health/health.route.ts`, handler gọi `checkCtrl()` ở controller. Controller gọi `check()` trong service. Service tạo một `Database` ở phạm vi module, mượn connection bằng `withConnection()`, gọi `connection.ping()`, rồi trả trạng thái `ok` hoặc `unavailable`. `withConnection()` luôn gọi `release()` trong `finally`.

```mermaid
sequenceDiagram
    participant Client
    participant Dispatcher
    participant Route as health.route
    participant Controller as health.controller
    participant Service as health.service
    participant DB as Database / MariaDB

    Client->>Dispatcher: GET /api/v1/health/check/:doctor/a/:a
    Dispatcher->>Dispatcher: tìm route; nhánh authRequired rỗng
    Dispatcher->>Route: handler(body, req, params)
    Route->>Controller: checkCtrl(...)
    Controller->>Service: check(...)
    Service->>DB: withConnection(connection.ping)
    DB-->>Service: ping thành công / lỗi
    Service-->>Controller: ok / unavailable
    alt DB hoạt động
        Controller-->>Dispatcher: 200 Health check passed
        Dispatcher-->>Client: success JSON
    else DB không hoạt động
        Controller->>Dispatcher: ApiError SERVICE_UNAVAILABLE
        Dispatcher-->>Client: error JSON 503
    end
```

Health service hiện nhận `_body`, `_req`, `params`, `_authContext` nhưng không sử dụng chúng. Controller chuyển các giá trị này cho service. Controller ném `SERVICE_UNAVAILABLE` nếu service trả `unavailable`.

## 6. Session flow

`modules/auth/index.ts` export `createSessionRouter()` từ `session.controller.ts`. Router tạo ba route POST. Controller cast `body` sang shape được mong đợi rồi gọi hàm service tương ứng; code chưa có schema validation runtime cho các body này.

```mermaid
flowchart TD
    Client --> Dispatcher
    Dispatcher --> SessionRoute[createSessionRouter]
    SessionRoute -->|/session/create| Create[createToken]
    SessionRoute -->|/session/verify| Verify[verifyToken]
    SessionRoute -->|/session/revoke| Revoke[revokeToken]
    Create --> DB[(sessions)]
    Verify --> DB
    Revoke --> DB
    DB --> Response[HttpResponse → Dispatcher JSON]
```

### Tạo session

Các hàm hiện có tên `createToken`/`verifyToken`, nhưng code này **không tạo JWT**: không có header/payload JWT hay chữ ký HS256. Nó tạo một bearer token ngẫu nhiên và kiểm tra token qua bản ghi DB; đây là flow token opaque theo source.

`createToken({ userId })`:

1. Trả `BAD_REQUEST` nếu `userId` rỗng.
2. Tạo 64 byte ngẫu nhiên và biểu diễn thành chuỗi hex.
3. Hash chuỗi đó bằng SHA-256.
4. Đặt `expires_at` thành thời điểm hiện tại cộng 15 phút.
5. Insert hash vào `sessions.id` cùng `user_id` và `expires_at`.
6. Trả `tokenHash` trong response.

Biến token ngẫu nhiên trước khi hash không được trả trong response; response trả chuỗi hash được lưu làm session ID. Vì response trả chính hash đang nằm trong DB, client dùng giá trị đó làm bearer token.

### Xác minh session

`verifyToken({ token })` tìm `sessions.id` bằng giá trị `token`, đồng thời yêu cầu `expires_at > CURRENT_TIMESTAMP` và `revoked_at IS NULL`. Không có row thì ném `UNAUTHORIZED`; có row thì trả `user_id`.

### Thu hồi session

`revokeToken({ token })` cập nhật `revoked_at = CURRENT_TIMESTAMP` cho row có `id` tương ứng và chưa bị revoke. Nếu `affectedRows` bằng 0 hoặc lớn hơn 1 thì ném `BAD_REQUEST`; nếu thành công, response nội bộ đặt `statusCode: 401` và message `Token revoked`. Dispatcher vẫn gọi `sendSuccess()`, nên HTTP status là 401 nhưng envelope có `status: "success"`.

### Hiện trạng cần chú ý: auth flag

Route revoke và health có `authRequired: true`, nhưng Dispatcher chưa kiểm tra token trong nhánh auth. Vì vậy cờ hiện chỉ là metadata trên route; nó chưa bảo vệ hai handler này. Route verify/create đặt `authRequired: false`.

## 7. Database

`Database` tạo MariaDB pool bằng `mariadb.createPool(databaseConfig)`. `withConnection()` có hai dạng: nhận callback dùng connection, hoặc nhận SQL cùng values; cả hai dạng lấy connection và release trong `finally`. `query()` gọi `pool.query()` trực tiếp. `close()` gọi `pool.end()`.

`db.config.ts` đọc các biến:

| Biến | Mặc định trong source |
|---|---|
| `DB_HOST` | `localhost` |
| `DB_PORT` | `3306` |
| `DB_USER` | `root` |
| `DB_PASSWORD` | chuỗi rỗng |
| `DB_NAME` | `db_medicare` |

Pool đặt `connectionLimit: 10`, `acquireTimeout: 10000`. Health service và session service hiện mỗi file tự tạo một instance `Database`; `app.ts` không tạo hay inject database dùng chung. `Database.close()` có trong source nhưng không được gọi trong `startServer()`.

## 8. JSON response và lỗi

`sendSuccess()` gửi envelope:

```json
{
  "status": "success",
  "message": "...",
  "data": {},
  "meta": { "timestamp": "..." }
}
```

`sendError()` gửi envelope có `status: "error"`, `message`, `error.code` và timestamp. Dispatcher truyền key của `errorMap` làm `error.code`, ví dụ `SERVICE_UNAVAILABLE` hoặc `ROUTE_NOT_FOUND`. `write.json.ts` đặt content type JSON UTF-8, ghi status code rồi `JSON.stringify()` body. Nếu response headers đã gửi thì gọi `res.destroy()`.

## 9. Bản đồ file source

| File | Vai trò hiện tại |
|---|---|
| `server/src/main.ts` | Entry point gọi `startServer()` |
| `server/src/app.ts` | Tạo route map, Dispatcher và HTTP server port 3000 |
| `server/src/routes/index.ts` | Tạo health/session route groups và map theo prefix |
| `server/src/routes/types/route.type.ts` | Route, handler, response, params và auth context types |
| `server/src/infrastructure/http/Dispatcher.ts` | Điều phối request, parse body, gọi handler và gửi response |
| `server/src/infrastructure/http/routeMatcher.ts` | Normalize path, tìm route và trích path params |
| `server/src/infrastructure/database/db.ts` | MariaDB pool, query, connection lifecycle |
| `server/src/modules/health/` | Health route, controller, service |
| `server/src/modules/auth/session/` | Session routes/controller, service và interface repo |
| `server/src/modules/auth/login/login.repo.ts` | File hiện rỗng |
| `server/src/shared/responseHepler/` | ApiError, error map và JSON response helpers |

## 10. Tóm tắt luồng chính

```text
main.ts
  → startServer() / app.ts
  → createApp()
  → registerRoutes()
  → node:http listener :3000
  → Dispatcher.distributing()
  → getMethod() + getPathname()
  → findRoute()
  → route handler
  → controller/service
  → Database/MariaDB nếu handler cần
  → sendSuccess() hoặc handleError() → sendError()
```
