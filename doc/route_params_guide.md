# Hướng dẫn khai báo endpoint có path parameter
> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-20 | **Chủ sở hữu:** Chưa xác định

Tài liệu này hướng dẫn cách khai báo và đọc tham số nằm trong đường dẫn, ví dụ `/doctors/123`. Cơ chế bên dưới đã được triển khai trong `src/infrastructure/http/routeMatcher.ts` và được Dispatcher gọi khi xử lý request.

## 1. Path parameter là gì?

Path parameter là một phần của URL được đặt tên trong khai báo route. Tên bắt đầu bằng dấu hai chấm (`:`):

```text
/doctors/:doctorId
```

Khi client gọi:

```text
/api/v1/doctors/123
```

route matcher ghép prefix `/api/v1` với path `/doctors/:doctorId`, rồi truyền giá trị cho handler như sau:

```ts
{ doctorId: "123" }
```

Giá trị parameter luôn là chuỗi. Nếu cần số, ngày tháng hoặc kiểu khác, tầng xử lý của endpoint phải tự kiểm tra và chuyển đổi.

## 2. Khai báo route

Trong file route của module, đặt tên parameter ngay tại segment cần nhận giá trị. Ví dụ route của module doctors:

```ts
import type { RouteDefinition } from "../../routes/types/route.type.js";

export function Routes(): RouteDefinition[] {
    return [
        {
            method: "GET",
            path: "/doctors/:doctorId",
            handler: (_body, _req, params) => ({
                data: {
                    doctorId: params?.doctorId,
                },
            }),
        },
    ];
}
```

Trong ứng dụng có controller, route thường chuyển parameter cho controller thay vì tạo response trực tiếp:

```ts
{
    method: "GET",
    path: "/doctors/:doctorId",
    handler: (_body, req, params) =>
        doctorController.getById(params?.doctorId, req),
}
```

`params` được khai báo tùy chọn trong `RouteHandler` để các handler cũ không cần thay đổi. Với handler của route động, đọc parameter bằng optional chaining như `params?.doctorId`. Nếu controller cần nhận `string`, hãy kiểm tra giá trị trước khi gọi controller hoặc khai báo controller nhận `string | undefined` và xử lý trường hợp thiếu.

## 3. URL đầy đủ được tạo như thế nào?

Route được khai báo tương đối với prefix của module. Ví dụ module có:

```ts
{
    prefix: "/api/v1",
    router: [
        {
            method: "GET",
            path: "/doctors/:doctorId",
            // ...
        },
    ],
}
```

URL đầy đủ là:

```text
/api/v1/doctors/:doctorId
```

Prefix API mặc định là `/api/v1` (có thể đổi bằng `API_PREFIX`). Prefix của module phải được cung cấp bởi factory module và module đó phải được đăng ký trong `src/routes/index.ts`; nếu không, Dispatcher không thể tìm route dù route definition đã được viết.

## 4. Khai báo nhiều parameter

Mỗi parameter chiếm đúng một segment. Ví dụ:

```ts
path: "/doctors/:doctorId/appointments/:appointmentId"
```

Với request:

```text
/api/v1/doctors/doctor-7/appointments/appointment-42
```

handler nhận:

```ts
{
    doctorId: "doctor-7",
    appointmentId: "appointment-42",
}
```

Tên parameter là key trong object `params`; giữ tên rõ nghĩa để handler và controller dễ đọc.

## 5. Cách gọi endpoint bằng curl

Gọi route `/api/v1/doctors/:doctorId` với ID là `123`:

```bash
curl "http://localhost:3000/api/v1/doctors/123"
```

`curl` nhận URL ngay sau lệnh; không viết từ `get` sau `curl`. Với GET, không cần thêm `-X GET`.

Nếu giá trị có ký tự cần URL encode, ví dụ khoảng trắng:

```bash
curl "http://localhost:3000/api/v1/doctors/doctor%2042"
```

Matcher decode segment parameter trước khi gửi vào handler, nên giá trị nhận được là `doctor 42`.

## 6. Path parameter khác query parameter

Hai dạng URL dưới đây khác nhau:

```text
/api/v1/doctors/123
/api/v1/doctors?id=123
```

URL thứ nhất có path parameter. Nó cần route `/doctors/:doctorId`, và handler đọc `params?.doctorId`.

URL thứ hai có query parameter. Query string không tham gia route matching; route `/doctors` vẫn được chọn. Handler có thể đọc query từ request:

```ts
handler: (_body, req) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    const id = url.searchParams.get("id");

    return { data: { id } };
}
```

Đừng khai báo `path: "/doctors/id=123"` để nhận ID thay đổi. Cách đó chỉ khớp đúng chữ `id=123`; parameter động phải có dạng `:id` trong một segment riêng.

## 7. Route tĩnh và route động cùng prefix

Có thể khai báo cả route tĩnh và route động:

```ts
[
    { method: "GET", path: "/doctors/:doctorId", handler: getDoctor },
    { method: "GET", path: "/doctors/search", handler: searchDoctors },
]
```

Khi gọi `/doctors/search`, cả hai pattern có khả năng khớp, nhưng matcher ưu tiên route có nhiều segment tĩnh hơn. Vì vậy request đi tới `/doctors/search`; `search` không bị coi là `doctorId`. Thứ tự khai báo hai route này không làm thay đổi kết quả.

## 8. Quy tắc matching hiện tại

- Method phải khớp route, ví dụ route `GET` chỉ nhận GET.
- Số segment phải khớp hoàn toàn. `/doctors/:doctorId` khớp `/doctors/123`, không khớp `/doctors/123/appointments`.
- Segment bắt đầu bằng `:` là parameter; phần còn lại là tên key.
- Mỗi parameter nhận một segment, không nhận nhiều segment.
- Giá trị parameter được `decodeURIComponent` trước khi handler nhận.
- Dấu `/` lặp và dấu `/` cuối được chuẩn hóa khi matching.
- Query string không tham gia matching.
- Route tĩnh được ưu tiên hơn route động khi cả hai khớp.

## 9. Những dạng chưa được hỗ trợ

Hiện matcher không triển khai wildcard, parameter tùy chọn, regular expression trong route, hoặc parameter bắt nhiều segment. Các ví dụ sau không có ngữ nghĩa đặc biệt:

```text
/files/*path
/doctors/:doctorId?
/files/:path+
```

Chỉ dùng dạng segment đơn giản như `/doctors/:doctorId`. Tránh lặp tên parameter trong cùng path, vì object kết quả chỉ có một giá trị cho mỗi key.

## 10. Khi request trả `ROUTE_NOT_FOUND`

Kiểm tra lần lượt:

1. URL bắt đầu đúng prefix API và prefix module.
2. Route group/module đã được đăng ký trong `src/routes/index.ts`.
3. HTTP method trùng với khai báo `method`.
4. Mỗi `:param` trong route ứng với đúng một segment trong URL.
5. Không đưa query parameter vào path, hoặc ngược lại.
6. Tên parameter có phần sau dấu `:`; ví dụ `:doctorId`, không chỉ `:`.

Ví dụ `/api/v1/health/check/id=123` hiện trả `ROUTE_NOT_FOUND`: health module chỉ đăng ký `GET /check`; chưa có route `/check/:id`.
