# MediCare Server — Wiring và ràng buộc tích hợp

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-21 | **Chủ sở hữu:** Fee

**Cơ sở mô tả:** cấu trúc hiện tại trong `server/src/`, được rà soát ngày 2026-12-21. Tài liệu tập trung vào cách các thành phần được nối với nhau, dữ liệu và trách nhiệm đi qua những ranh giới nào, cùng các ràng buộc cần giữ khi mở rộng server. Tên module trong sơ đồ luôn là tên tổng quát.

## 1. Mục đích và phạm vi

Tài liệu này mô tả wiring của server: điểm khởi động, composition root, route registry, `Dispatcher`, authorization infrastructure, database infrastructure, shared response/error helpers và đường gọi module. Nội dung giúp người phát triển xác định nơi cần đăng ký một route group và biết thành phần nào sở hữu từng dependency.

Đây là tài liệu kiến trúc wiring, không phải hợp đồng API. Tài liệu không liệt kê endpoint, route nghiệp vụ cụ thể, body schema, hay response schema theo từng module. Các tên `Module`, `ModuleRouteFactory`, `ModuleController` và `ModuleService` là placeholder cho mọi module.

### Đọc nhanh: module mới đi dây như thế nào

```mermaid
flowchart LR
    Factory[Module route factory] -->|RouteDefinition[]| Registry[registerRoutes]
    Registry -->|route map lúc khởi động| Dispatcher[Dispatcher]
    Client[HTTP client] -->|request| Dispatcher
    Dispatcher -->|gọi handler đã match| Route[Module route handler]
    Route --> Logic[Module logic]
    Logic -->|HttpResponse| Route
    Route -->|HttpResponse| Dispatcher
    Dispatcher -->|sendSuccess hoặc sendError| Client
```

Người mới chỉ cần nhớ năm việc:

1. Tạo route factory trong `server/src/modules/<module>/`; factory trả về `RouteDefinition[]`.
2. Trong route definition, handler gọi phần xử lý của module.
3. Đăng ký route factory trong `server/src/routes/index.ts`; nếu chưa đăng ký ở đây, request sẽ không tìm thấy route.
4. Đặt `authRequired: true` trên route cần kiểm tra session/user. Route khác bỏ qua authorization.
5. Trả `HttpResponse` khi thành công hoặc ném `ApiError` khi cần trả lỗi. `Dispatcher` tự gửi JSON response.

Khung route tối thiểu dưới đây chỉ minh họa cách nối handler; hãy thay placeholder bằng tên và path của module đang làm:

```ts
import type { RouteDefinition } from "../../routes/types/route.type.js";
import { moduleController } from "./module.controller.js";

export function createModuleRoutes(): RouteDefinition[] {
  return [
    {
      method: "GET",
      path: "/<relative-path>",
      authRequired: false,
      handler: (body, req, params, authContext) =>
        moduleController(body, req, params, authContext),
    },
  ];
}
```

Sau đó `routes/index.ts` tạo một `RouteGroup` cho factory này và đưa cặp `[group.prefix, group]` vào `Map`. Nếu route cần authorization, đổi cờ thành `true`; phần còn lại của đường request không đổi.

`Dispatcher` đã lo việc đọc request, tìm route, xác thực theo cờ route, parse JSON và gửi response. Module không cần tự tạo HTTP server hay tự tìm route. Nếu module cần database, trước khi viết service cần thống nhất nó dùng dữ liệu trong bộ nhớ hay MariaDB; phần “Giới hạn của wiring hiện tại” ghi rõ mâu thuẫn hiện có giữa hướng dẫn Sprint 1 và source.

## 2. Mô hình wiring tổng quát

Có hai thời điểm cần phân biệt:

1. **Wiring lúc khởi động:** `main.ts` gọi app composition. App tạo database cho authorization, lấy route map từ registry, tạo authorization handler và đưa hai dependency này vào `Dispatcher`.
2. **Gọi lúc chạy request:** `Dispatcher` tìm route trong map. Khi có route phù hợp, nó gọi handler đã được module cung cấp trong `RouteDefinition`. Lời gọi đi từ route handler vào controller/service; `HttpResponse` quay lại `Dispatcher` để gửi success response. Lỗi được ném ngược về `Dispatcher` để map thành error response.

```mermaid
flowchart LR
    subgraph Runtime[Runtime và composition]
        Main[main.ts] --> Start[startServer]
        Start --> App[app.ts: createApp]
        App --> Registry[registerRoutes]
        App --> AuthDB[Database instance do app tạo]
        AuthDB --> AuthFactory[createAuthorization]
        AuthFactory --> AuthHandler[AuthorizationHandler]
        App --> Dispatcher[Dispatcher]
        Registry -->|Map route groups| Dispatcher
        AuthHandler -->|dependency được inject| Dispatcher
        App --> Listener[RequestListener]
        Start -->|createServer và listen| Listener
    end

    Registry -->|gọi route factory| ModuleFactory[Module route factory]
    ModuleFactory -->|RouteDefinition[]| Registry

    Client[HTTP client] -->|request| Listener
    Listener --> Dispatcher
    Dispatcher -->|route khớp: gọi callback| ModuleRoute[Module route handler]
    ModuleRoute -->|nếu module tách controller| ModuleController[Module controller]
    ModuleRoute -->|có thể gọi trực tiếp| ModuleService[Module service]
    ModuleController -->|gọi service| ModuleService
    ModuleService -->|kết quả qua controller| ModuleController
    ModuleService -->|có thể query| ModuleDB[Database infrastructure]
    ModuleDB --> MariaDB[(MariaDB)]
    MariaDB -->|query result| ModuleDB
    ModuleDB --> ModuleService
    ModuleService -->|nếu route gọi service trực tiếp| ModuleRoute
    ModuleController -->|nếu có controller| ModuleRoute
    ModuleRoute -->|HttpResponse| Dispatcher
    ModuleRoute -.->|throw error| Dispatcher

    Dispatcher -->|kết quả bình thường| Success[sendSuccess]
    Dispatcher -->|lỗi đã bắt| Error[sendError]
    Success -->|JSON qua ServerResponse| Listener
    Error -->|JSON qua ServerResponse| Listener
    Listener -->|HTTP response| Client
```

Mũi tên `Registry → ModuleFactory` thể hiện registry import/gọi factory để lắp route. Mũi tên `Dispatcher → ModuleRoute` thể hiện lời gọi runtime qua function handler đã có trong route definition; `Dispatcher` không cần import trực tiếp controller hay service của module.

Các node controller/service mô tả những thành phần có thể có bên trong module, không phải yêu cầu mỗi module phải có đủ từng file hoặc class. Type boundary mà hạ tầng HTTP yêu cầu là `RouteHandler` nhận tham số và trả `HttpResponse`; module có thể tổ chức phần logic bên trong theo cách phù hợp với source của nó.

## 3. Wiring lúc khởi động

```mermaid
sequenceDiagram
    participant Main as main.ts
    participant App as app.ts
    participant DB as Database
    participant Registry as route registry
    participant Factory as Module route factory
    participant Auth as Authorization factory
    participant UserStore as UserStorage
    participant Dispatcher
    participant HTTP as node:http

    Main->>App: startServer()
    App->>App: createApp()
    App->>DB: new Database()
    App->>Registry: registerRoutes()
    Registry->>Factory: tạo route definitions
    Factory-->>Registry: RouteDefinition[]
    Registry-->>App: Map<string, RouteGroup>
    App->>Auth: createAuthorization(database)
    Auth->>UserStore: createUserStorage(database)
    UserStore-->>Auth: UserStorage
    Auth-->>App: AuthorizationHandler
    App->>Dispatcher: new Dispatcher(routes, authorize)
    App-->>Main: RequestListener
    Main->>HTTP: createServer(RequestListener)
    Main->>HTTP: listen(3000)
```

Wiring này được thực hiện tường minh, không có container tự dò module hay tự tạo binding theo convention:

- `main.ts` chỉ gọi `startServer()`.
- `app.ts` là composition root của tiến trình. Nó tạo dependency cấp app và đưa route map cùng authorization handler vào `Dispatcher`.
- `routes/index.ts` là điểm đăng ký module route factory. Factory của module trả về `RouteDefinition[]`; registry gom chúng thành `Map<string, RouteGroup>`.
- `createAuthorization(database)` tạo handler xác thực và tạo `UserStorage` với cùng database abstraction.
- `Dispatcher` nhận route map và authorization handler qua constructor. Khi xử lý request, nó không khởi tạo các dependency này lại.
- `startServer()` dựng `node:http` server từ listener mà `createApp()` trả về rồi mở cổng `3000`.

`API_PREFIX` được đọc trong route registry, mặc định là `/api/v1`. Registry ghép prefix đó với prefix riêng của mỗi route group. Các prefix của group phải duy nhất vì map được key theo prefix; nếu key trùng, phần tử sau trong `Map` thay phần tử trước.

## 4. Ranh giới dependency và chiều phụ thuộc

```mermaid
flowchart TB
    Main[Runtime entry: main.ts] --> App[Composition root: app.ts]

    App --> Registry[Route registry]
    App --> Dispatcher[HTTP Dispatcher]
    App --> AuthFactory[Authorization factory]
    App --> AppDatabase[Database instance cho authorization]

    Registry -->|import và gọi factory| ModuleRouteFactory[Module route factory]
    ModuleRouteFactory -->|trả RouteDefinition[]| Registry
    Registry -->|route map được truyền vào| Dispatcher
    AuthFactory -->|tạo authorize function| Dispatcher
    AppDatabase --> AuthFactory

    Dispatcher --> Matcher[Route matcher]
    Dispatcher -->|chỉ route authRequired| Authorization[Authorization handler]
    Authorization --> UserStorage[UserStorage]
    Authorization --> AppDatabase
    UserStorage --> AppDatabase

    Dispatcher -.->|gọi handler đã đăng ký| ModuleRoute[Module route]
    ModuleRoute -->|nếu được tách riêng| ModuleController[Module controller]
    ModuleRoute -->|hoặc gọi trực tiếp| ModuleService[Module service]
    ModuleController --> ModuleService
    ModuleService -->|kết quả qua controller| ModuleController
    ModuleService -->|source hiện tại có thể tự tạo| ModuleDatabase[Database instance của module service]
    ModuleDatabase --> MariaDB[(MariaDB)]
    MariaDB -->|kết quả query| ModuleDatabase
    ModuleDatabase --> ModuleService
    ModuleService -->|khi route gọi trực tiếp| ModuleRoute
    ModuleController -->|nếu được tách riêng| ModuleRoute

    Dispatcher --> Shared[Shared response / error helpers]
    ModuleController --> Shared
    ModuleService --> Shared
    Types[Route và response types] --> Dispatcher
    Types --> ModuleRoute
    Types --> ModuleController
```

### 4.1. Các ranh giới được thể hiện trong source

| Ranh giới | Wiring hiện tại |
| --- | --- |
| Runtime → app | `main.ts` gọi `startServer()`; không nhận route hoặc database trực tiếp. |
| App → registry | `app.ts` gọi `registerRoutes()` và nhận route map. |
| Registry → module | `routes/index.ts` import route factory từ module rồi gọi factory để lấy danh sách route. |
| App → `Dispatcher` | App truyền route map và authorization handler vào constructor. |
| `Dispatcher` → module | Chỉ gọi `route.handler` của route đã match; module tự quyết định handler gọi controller, service hay xử lý trực tiếp. |
| `Dispatcher` → authorization | Chỉ gọi handler khi route có `authRequired: true`. |
| Authorization → database | App tạo một `Database`, truyền vào authorization factory; authorization tạo `UserStorage` từ cùng dependency. |
| Module service → database | Một số service hiện tự gọi `new Database()` ở phạm vi file; đây là wiring riêng, không được app inject. |
| Module/Dispatcher → shared | `ApiError` và response helpers được import để ném lỗi hoặc serialize response. |

### 4.2. Dependency rules để giữ cấu trúc dễ lần theo

Các quy tắc dưới đây mô tả cách mở rộng phù hợp với wiring đang có; mục 10 nêu các giới hạn mà source hiện chưa giải quyết thống nhất.

1. `main.ts` chỉ khởi động app. Không đăng ký route hoặc tạo handler nghiệp vụ tại entry point.
2. `app.ts` là nơi nối các dependency cấp tiến trình. Route module không tự dựng `Dispatcher` hoặc `node:http` server.
3. `routes/index.ts` chịu trách nhiệm đăng ký route factory. Route factory trả dữ liệu route; không tự mở listener.
4. `Dispatcher` phụ thuộc vào interface/type của route và handler được inject. Nó không cần import file controller/service cụ thể.
5. `Dispatcher` gọi route handler, không gọi controller/service trực tiếp. Module có thể nối handler tới controller, service hoặc cả hai; source hiện không enforce một cấu trúc nội bộ duy nhất.
6. Shared error/response helpers là dependency dùng chung ở phía trong; chúng không nên phụ thuộc ngược vào route registry hoặc module.
7. Mọi route cần authorization phải khai báo `authRequired: true`; không dựa vào việc tự gọi authorization từ service.
8. Service muốn truy cập database phải dùng `Database` và query có parameter values. Cách cấp instance cần được ghi rõ, vì source hiện có cả instance do app cấp và instance do service tự tạo.

Các quy tắc trên là ràng buộc kiến trúc được nêu để giữ dependency direction. TypeScript không tự cấm mọi import ngược; việc tuân thủ vẫn cần review code.

## 5. Wiring của route và handler

Một `RouteGroup` chứa `prefix` và `router: RouteDefinition[]`. Mỗi route definition chứa method, path tương đối trong group, handler và `authRequired` tùy chọn. Route matcher ghép prefix với path, chuẩn hóa slash rồi so method và pathname.

### 5.1. Điều kiện đăng ký route

- Route factory phải trả `RouteDefinition[]`, không phải function hoặc một route đơn lẻ.
- Method phải thuộc `HttpMethod`: `GET`, `POST`, `PUT`, `PATCH` hoặc `DELETE`.
- Prefix của từng group phải duy nhất trong `Map`.
- Path là phần tương đối với group prefix. Segment bắt đầu bằng `:` trở thành path parameter chuỗi.
- Matcher yêu cầu method và số segment khớp; segment tĩnh được ưu tiên hơn segment động khi có nhiều match.
- Module chỉ được gọi khi route definition đã được registry đưa vào map và matcher chọn được route.

### 5.2. Tham số đi qua handler

`Dispatcher` gọi handler theo thứ tự `(body, req, params, authContext)`:

| Đầu vào | Nguồn và giới hạn |
| --- | --- |
| `body` | `unknown`; JSON đã parse cho `POST`/`PUT`/`PATCH`, nếu body rỗng thì `null`. Các method còn lại nhận `null`. |
| `req` | `IncomingMessage` gốc; handler có thể đọc header hoặc metadata request. |
| `params` | `Record<string, string>` chứa parameter đã URL decode. Không có validation nghiệp vụ ở matcher. |
| `authContext` | `AuthContext` khi authorization chạy thành công; nếu route không yêu cầu auth thì không được Dispatcher tạo context. |

Body parser thuộc `Dispatcher`, không phải module. Nó yêu cầu `Content-Type` có `application/json`, giới hạn body 1 MiB và chỉ parse cú pháp JSON. Module vẫn phải kiểm tra shape, type và rule nghiệp vụ trước khi dùng dữ liệu.

### 5.3. Giá trị trả về và lỗi

Handler trả `HttpResponse` đồng bộ hoặc promise; response phải có `data`, còn `message` và `statusCode` là tùy chọn. Khi handler hoàn tất bình thường, `Dispatcher` gọi `sendSuccess()`.

Nếu controller/service/handler ném `ApiError`, lỗi quay về `Dispatcher`; `errorMap` cung cấp status/message cho `sendError()`. Lỗi không phải `ApiError` hoặc có code không được map sẽ thành `INTERNAL_SERVER_ERROR`. Vì mọi kết quả bình thường đều đi qua `sendSuccess()`, đặt `statusCode: 401` trong `HttpResponse` không làm đổi envelope thành error response.

## 6. Wiring của authorization và database

### 6.1. Authorization được inject một lần ở composition root

`app.ts` tạo `Database`, rồi gọi `createAuthorization(database)`. Factory tạo `UserStorage` dùng cùng database abstraction và trả `AuthorizationHandler`. App đưa handler đó vào `Dispatcher`; `Dispatcher` gọi handler theo cờ `authRequired` của route.

```mermaid
flowchart LR
    App[app.ts] -->|new Database| DB[(MariaDB pool A)]
    App -->|createAuthorization(database)| AuthFactory[Authorization factory]
    DB --> AuthFactory
    AuthFactory -->|createUserStorage(database)| UserStorage[UserStorage]
    AuthFactory -->|AuthorizationHandler| Dispatcher[Dispatcher]
    DB -->|sessions query| Authorization[Authorization handler]
    UserStorage -->|users query| DB
    Dispatcher -->|route.authRequired = true| Authorization
    Authorization -->|AuthContext hoặc ApiError| Dispatcher
```

Request được bảo vệ đi qua hai truy vấn đọc thường gặp: session theo bearer token, sau đó user theo id trong session. Request không bật `authRequired` bỏ qua cổng này. Token là opaque và được đối chiếu với session trong database; đây không phải wiring của JWT signature verifier.

Authorization handler đọc `Authorization: Bearer <token>` và header `user_id`. `user_id` phải là số nguyên dương an toàn; sau đó handler so nó với user id trong row session. Session query lấy trạng thái hết hạn và thu hồi. Nếu session còn hiệu lực và user id khớp, `UserStorage` truy vấn user theo id. Chỉ sau khi cả hai bước thành công, handler trả `AuthContext` cho `Dispatcher`; nếu có lỗi, handler ném `ApiError` để request dừng trước module.

### 6.2. Database ownership hiện tại

Mỗi `new Database()` gọi `mariadb.createPool()` và tạo pool riêng. `app.ts` quản lý instance được dùng bởi authorization; source hiện tại cũng có service module tự tạo `Database` ở phạm vi file. Những pool riêng này không được truyền qua app composition và không tự chia sẻ pool authorization.

| Cách tạo database | Ai tạo | Ai dùng | Hệ quả wiring |
| --- | --- | --- | --- |
| Instance cấp app | `app.ts` | Authorization handler và `UserStorage` | Có thể thay dependency ở composition root bằng một object tương thích `query`. |
| Instance ở module service | Service file của module | Service đó | Tạo pool riêng; app không điều khiển instance này qua constructor. |

`Database.withConnection()` luôn release connection trong `finally`. `Database.query()` dùng `pool.query()`. `Database.close()` có trong abstraction, nhưng app hiện chưa nối nó với shutdown lifecycle. Tài liệu không giả định rằng các pool module đã được đóng khi server dừng.

Cấu hình pool được tạo trong database infrastructure:

| Biến / thuộc tính | Giá trị mặc định trong source |
| --- | --- |
| `DB_HOST` | `localhost` |
| `DB_PORT` | `3306` |
| `DB_USER` | `root` |
| `DB_PASSWORD` | Chuỗi rỗng |
| `DB_NAME` | `db_medicare` |
| `connectionLimit` | `10` |
| `acquireTimeout` | `10000` ms |

Giá trị mặc định là fallback trong code, không phải cấu hình khuyến nghị cho môi trường triển khai. `DB_PORT` được chuyển bằng `Number()`; source không kiểm tra cấu hình sau bước chuyển đổi.

## 7. Luồng wiring của một request

```mermaid
sequenceDiagram
    participant Client as HTTP client
    participant HTTP as node:http
    participant D as Dispatcher
    participant Matcher as Route matcher
    participant Auth as Authorization handler
    participant AuthDB as Database pool for authorization
    participant Route as Module route handler
    participant Logic as Module logic: controller / service
    participant ModuleDB as Database pool for module service
    participant Response as Response helpers

    Client->>HTTP: HTTP request
    HTTP->>D: IncomingMessage + ServerResponse
    D->>Matcher: method + normalized pathname + route map
    Matcher-->>D: route + params
    alt Không có route
        D->>Response: sendError(ROUTE_NOT_FOUND)
    else Có route
        opt route.authRequired = true và authorization thành công
            D->>Auth: authorize(req)
            Auth->>AuthDB: kiểm tra session và user
            AuthDB-->>Auth: dữ liệu xác thực
            Auth-->>D: AuthContext
        end
        Note over D,Auth: Với route bảo vệ, nếu authorization ném ApiError thì Dispatcher gọi sendError và không gọi module.
        D->>D: parse JSON body nếu method nhận body
        D->>Route: handler(body, req, params, authContext)
        alt Handler delegate phần xử lý riêng
            Route->>Logic: gọi controller / service
            opt Phần xử lý cần database
                Logic->>ModuleDB: query hoặc withConnection
                ModuleDB-->>Logic: query result
            end
            Logic-->>Route: kết quả xử lý
        else Handler tự xử lý trực tiếp
            Route->>Route: xử lý logic module
        end
        alt Module trả bình thường
            Route-->>D: HttpResponse
            D->>Response: sendSuccess(data, message, statusCode)
        else Module ném lỗi
            Route-->>D: ApiError hoặc lỗi được propagate
            D->>Response: sendError(errorMap)
        end
    end
    Response-->>HTTP: ghi JSON vào ServerResponse
    HTTP-->>Client: HTTP response
```

Sơ đồ thể hiện nhánh có route hợp lệ và, nếu route được bảo vệ, authorization thành công. Nếu authorization ném lỗi, module không được gọi: `dispatchRequest()` kết thúc bằng lỗi và `distributing()` chuyển lỗi đó sang `sendError()`. Luồng chỉ đi vào module sau khi route được tìm thấy, authorization hoàn tất nếu route yêu cầu, và body parser hoàn tất nếu method nhận body.

Phần bên trong module có thể gọi controller/service hoặc xử lý trong handler. Giá trị trả về từ module phải đi qua `RouteHandler` về `Dispatcher`; module không tự ghi HTTP response trong đường wiring chuẩn hiện tại. Lỗi từ controller/service được propagate qua handler về `Dispatcher`.

Nếu lỗi phát sinh trong authorization hoặc body parser, `dispatchRequest()` dừng trước khi gọi module. `distributing()` bắt lỗi đó và gọi `handleError()`. Nếu lỗi phát sinh trong handler/controller/service, promise của handler reject về cùng boundary này. `sendError()` là nơi ghi response lỗi.

## 8. Checklist wiring khi thêm một module

1. Tạo route factory trả về `RouteDefinition[]`.
2. Tạo route group với prefix riêng trong route registry; đảm bảo prefix không trùng group khác.
3. Nối route handler với phần xử lý module; nếu có controller/service riêng, giữ lời gọi bên trong module và để kết quả quay về handler.
4. Đánh dấu `authRequired: true` trên từng route cần cổng authorization chung.
5. Giữ type của body là `unknown` ở ranh giới Dispatcher; kiểm tra dữ liệu trong module trước khi dùng.
6. Trả `HttpResponse` cho kết quả bình thường; ném `ApiError` cho lỗi cần map thành error response.
7. Khi service cần database, chọn và ghi rõ ownership của `Database`. Đừng mặc định instance của service là pool app đã tạo.
8. Không tạo HTTP listener hoặc tự gọi response helper trực tiếp từ service; để request đi qua `Dispatcher` và response boundary.
9. Không thêm logic nghiệp vụ vào route registry, app composition hoặc `Dispatcher`; các thành phần đó chỉ nối dependency và điều phối HTTP.

Checklist này không đặt tên hoặc giới hạn số module. Mỗi module mới cần được đăng ký ở route registry để có mặt trong runtime route map.

## 9. Bản đồ file liên quan đến wiring

| Vị trí | Trách nhiệm wiring |
| --- | --- |
| `server/src/main.ts` | Gọi `startServer()`. |
| `server/src/app.ts` | Composition root; tạo database cho authorization, route map, authorization handler, Dispatcher và HTTP listener. |
| `server/src/routes/index.ts` | Điểm đăng ký route factory và tạo `Map<string, RouteGroup>`. |
| `server/src/routes/types/route.type.ts` | Các type boundary giữa registry, Dispatcher và module handler. |
| `server/src/infrastructure/http/Dispatcher.ts` | Nhận dependencies, điều phối route/auth/body/module/response/error. |
| `server/src/infrastructure/http/routeMatcher.ts` | Chọn route và xây params từ URL. |
| `server/src/infrastructure/http/Authorization.ts` | Factory và handler xác thực được inject vào Dispatcher. |
| `server/src/infrastructure/database/db.ts` | Pool, query, connection lifecycle và close. |
| `server/src/infrastructure/database/user.storage.ts` | Storage được authorization factory tạo từ database abstraction. |
| `server/src/shared/responseHepler/` | Error mapping, success/error serialization và JSON writer. |
| `server/src/modules/<module>/` | Route factory, controller và service; tên module cụ thể được giữ ngoài sơ đồ. |

## 10. Giới hạn của wiring hiện tại

- Wiring route là thủ công trong registry; source không có auto-discovery hoặc dependency injection container.
- TypeScript types mô tả interface nhưng không xác thực body JSON lúc runtime.
- Database ownership chưa thống nhất: instance authorization được app truyền vào, trong khi service module có thể tự tạo pool riêng.
- `Dispatcher` gọi `console.log(result)` trước success response; kết quả chứa dữ liệu nhạy cảm có thể đi vào stdout.
- Không thấy shutdown hook gọi `Database.close()` trong `startServer()`.
- Những ràng buộc dependency direction trong tài liệu này không được compiler enforce toàn bộ; cần duy trì qua code review.

