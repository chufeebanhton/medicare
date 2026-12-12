# Repository contracts

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-13 | **Chủ sở hữu:** Nguyên

Tài liệu này quy định hành vi mà repository adapter phải cung cấp cho service. Nó mô tả contract dùng chung cho adapter in-memory hiện tại và adapter SQL trong tương lai; không định nghĩa schema bảng, query SQL hay API HTTP.

## Ranh giới kiến trúc

- Interface repository nằm trong module nghiệp vụ; service chỉ phụ thuộc vào interface.
- Adapter cụ thể nằm trong `server/src/infrastructure/adapters/` và implement interface của module.
- `server/src/infrastructure/adapters/data/*.data.ts` chứa dữ liệu seed/khởi tạo, không phải state đang chạy.
- `server/src/infrastructure/adapters/state/*.state.ts` chứa adapter và state volatile trong RAM. Trong Sprint 1, đây là nguồn dữ liệu chính, chưa phải cache.
- `app.ts` là composition root: khởi tạo adapter, tạo service bằng constructor injection và nối request handler. `seed()` và `clear()` là tiện ích riêng của adapter/test, không thuộc repository contract.
- Adapter chuyển đổi dữ liệu từ hệ lưu trữ thành các kiểu domain; không để kiểu của driver SQL lọt vào service.

## Account repository

Contract hiện nằm trong [`AuthRepository`](../../src/modules/auth/auth.repository.ts). Service chuẩn hóa email thành lowercase và trim khoảng trắng trước khi gọi repository.

| Method | Kết quả và hành vi bắt buộc |
|---|---|
| `findByEmail(email)` | Trả `AuthRecord` nếu tìm thấy; nếu không trả `null`. Nhận email đã chuẩn hóa từ service. |
| `findById(id)` | Trả `AuthRecord` nếu tìm thấy; nếu không trả `null`. |
| `existsByEmail(email)` | Trả `true` nếu email đã tồn tại, ngược lại `false`. Nhận email đã chuẩn hóa. |
| `create(data)` | Lưu account và trả `AuthRecord` hoàn chỉnh, gồm ID được adapter cấp hoặc DB trả về. Không yêu cầu service tự tạo ID. |

`AuthRecord` hiện gồm `id`, `fullName`, `email` và `passwordHash`. Repository không trả trực tiếp SQL row. `AuthService` chịu trách nhiệm chỉ đưa `AuthUser` (không có `passwordHash`) vào response.

### Tính duy nhất của email

Email phải duy nhất sau khi chuẩn hóa. Hiện service gọi `existsByEmail()` trước `create()`, nhưng hai thao tác này không nguyên tử; hai request đồng thời có thể cùng vượt qua bước kiểm tra. Adapter SQL cần unique constraint trên email chuẩn hóa và phải chuyển lỗi trùng thành lỗi nghiệp vụ tương thích với hành vi đăng ký hiện tại (`409`).

Đây là điều kiện cần bảo đảm khi triển khai SQL; contract hiện chưa định nghĩa kiểu lỗi duplicate riêng ở tầng repository. Cần thống nhất cách biểu diễn lỗi này trước khi viết SQL adapter.

## Access-token repository

Contract hiện nằm trong [`AccessTokenRepository`](../../src/modules/accessToken/accessToken.repository.ts).

| Method | Kết quả và hành vi bắt buộc |
|---|---|
| `store(tokenHash, userId, expiresAt)` | Lưu hash token, chủ sở hữu và thời hạn. Không lưu token thô. `expiresAt` là Unix epoch milliseconds. |
| `findUserId(tokenHash, now?)` | Trả `userId` khi token tồn tại và chưa hết hạn; trả `null` nếu không tồn tại hoặc `expiresAt <= now`. Nếu không truyền `now`, dùng thời gian hiện tại theo cùng đơn vị milliseconds. |
| `revokeByUserId(userId)` | Thu hồi mọi token của user đó. Gọi nhiều lần vẫn hợp lệ; không có token tương ứng thì không tạo lỗi not-found. |

Việc xóa vật lý record hết hạn không phải điều kiện của contract. Adapter in-memory hiện xóa record đó khi tra cứu; adapter SQL có thể dọn riêng, miễn là token hết hạn luôn bị từ chối.

## Hành vi lỗi chung

- Không tìm thấy dữ liệu là kết quả `null` hoặc `false` như method quy định, không phải lỗi hạ tầng.
- Lỗi lưu trữ thật sự phải được reject/throw để service hoặc HTTP boundary xử lý; adapter không được trả kết quả thành công giả.
- Repository không trả response HTTP và không phụ thuộc vào controller, route hay định dạng JSON.

## Conformance checklist

Cùng một bộ kiểm tra hành vi nên chạy với từng adapter; thêm SQL adapter sau này thì chạy lại cùng bộ kiểm tra.

### Account

- Tìm kiếm account có/không tồn tại theo email chuẩn hóa.
- Tìm theo ID có/không tồn tại.
- `existsByEmail` đúng trước và sau khi tạo account.
- Tạo account trả về record có ID và record đó đọc lại được.
- Không cho tạo hai account cùng email chuẩn hóa; kiểm tra cả hai request cạnh tranh khi adapter hỗ trợ concurrency.
- `passwordHash` không xuất hiện trong `AuthUser` trả về từ service.

### Access token

- Token mới lưu có thể tra ra đúng `userId`; hash khác hoặc không tồn tại trả `null`.
- Token hợp lệ ngay trước `expiresAt`; hết hạn tại `expiresAt`.
- Token hết hạn bị từ chối dù adapter có xóa vật lý record hay không.
- Thu hồi xóa hiệu lực tất cả token của một user, không ảnh hưởng token của user khác.
- Một user có thể có nhiều token đang hoạt động.

## Thay adapter bằng SQL

Để thay adapter mà không đổi service:

1. Tạo adapter SQL implement đúng interface repository.
2. Giữ nguyên kiểu dữ liệu và hành vi mô tả trong tài liệu này.
3. Dùng unique constraint cho email chuẩn hóa; map duplicate violation về lỗi nghiệp vụ đã thống nhất.
4. Chuyển ID do DB tạo thành `AuthRecord.id` khi trả kết quả `create()`.
5. So sánh hạn token theo epoch milliseconds hoặc chuyển đổi nhất quán ở adapter.
6. Chỉ đổi cách khởi tạo adapter tại composition root; không đưa query SQL vào service.

Thiết kế cache, đồng bộ token giữa nhiều server instance và schema SQL nằm ngoài phạm vi contract này.
