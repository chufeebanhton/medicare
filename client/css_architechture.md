# Kiến trúc CSS

Client sử dụng các stylesheet dùng chung cho nền tảng giao diện toàn ứng
dụng, đồng thời đặt CSS riêng của từng trang hoặc tính năng gần với mã nguồn
sở hữu chúng.

## Cấu trúc

```text
client/
├── index.html
├── login.html
└── src/
    ├── main.ts
    ├── styles/
    │   ├── variables.css
    │   ├── base.css
    │   └── home.css
    └── features/
        └── auth/
            └── auth.css
```

## Trách nhiệm của từng file

| File | Trách nhiệm |
|---|---|
| `src/styles/variables.css` | Chứa các design token dùng chung như màu sắc, kiểu chữ, màu nền và màu viền focus. |
| `src/styles/base.css` | Chứa kiểu chữ toàn cục, các quy tắc nền tảng/reset và kiểu focus dùng chung. |
| `src/styles/home.css` | Chứa CSS chỉ dùng cho trang chủ. |
| `src/features/auth/auth.css` | Chứa CSS chỉ dùng cho tính năng đăng nhập và đăng ký. |

Chỉ tạo stylesheet dùng chung khi có nhiều trang hoặc tính năng thực sự sử
dụng các kiểu đó. Nếu component chỉ thuộc một feature, hãy đặt CSS trong
feature tương ứng. Không tạo các file `layout.css` hoặc `components.css`
trống khi chưa có kiểu giao diện dùng chung cho các mục đích đó.

## Nạp stylesheet

Trang chủ nạp CSS thông qua `src/main.ts`:

```ts
import "./styles/variables.css";
import "./styles/base.css";
import "./styles/home.css";
```

Trang đăng nhập chỉ nạp các stylesheet nền dùng chung và stylesheet của
feature thông qua `login.html`:

```html
<link rel="stylesheet" href="/src/styles/variables.css">
<link rel="stylesheet" href="/src/styles/base.css">
<link rel="stylesheet" href="/src/features/auth/auth.css">
```

Hãy nạp biến và CSS nền dùng chung trước CSS riêng của trang hoặc feature.
Không nạp stylesheet trang chủ trong trang đăng nhập, và không import trùng
lặp stylesheet ở cả HTML lẫn entry point TypeScript.

## Quy ước viết CSS

- Đặt tên class theo `kebab-case`; giới hạn selector trong phạm vi trang hoặc
  feature sở hữu chúng.
- Đặt các giá trị thiết kế có thể tái sử dụng trong `variables.css`; không
  định nghĩa lại design token dùng chung trong stylesheet riêng của trang.
- Đặt selector phần tử toàn cục trong `base.css`. CSS của feature không nên
  ảnh hưởng đến các trang không liên quan.
- Đặt CSS riêng của trang trong stylesheet của trang đó. Đặt CSS riêng của
  feature cạnh các module TypeScript thuộc feature đó.
- Chỉ tạo stylesheet component dùng chung sau khi component thực sự được tái
  sử dụng ở nhiều feature.
- Khai báo thứ tự nạp CSS rõ ràng để quy tắc riêng của trang hoặc feature có
  thể ghi đè kiểu nền dùng chung một cách có chủ đích.

Sau khi thay đổi cách tổ chức CSS, hãy chạy `npm run build` tại thư mục
`client/` và kiểm tra các trang bị ảnh hưởng trên trình duyệt.
