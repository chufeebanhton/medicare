# JWT Playground
> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-20 | **Chủ sở hữu:** Chưa xác định

## Mục đích

Playground nhỏ để thấy JWT được tạo và xác minh ra sao. Nó chạy riêng, không dùng database, không mở HTTP server và không tham gia vào auth production.

## Chạy

Từ thư mục `server/`:

```bash
npm run jwt:playground
```

Script dùng `node:crypto`; không cần cài dependency. Mỗi lần chạy tạo secret ngẫu nhiên trong bộ nhớ, tạo JWT HS256 rồi in kết quả các bước.

Để chỉ tạo và in token:

```bash
npm run jwt:create
```

Hàm tạo token là `createToken(payload, secret)` trong `src/scripts/jwt-token.ts`. `payload` gồm các claim `iss`, `aud`, `sub`, `sid`, `iat`, `exp`, `jti`; `secret` là `Buffer` dùng để ký HS256. Hàm trả về chuỗi JWT.

## Những gì cần quan sát

1. Token có ba phần ngăn bằng dấu chấm: `header.payload.signature`.
2. Header và payload được Base64URL encode nên có thể decode để đọc; chúng không được mã hóa để giữ bí mật.
3. Chữ ký HMAC-SHA-256 được tính trên chính chuỗi `header.payload`.
4. Khi đổi `sub` nhưng giữ chữ ký cũ, verifier báo chữ ký không khớp.
5. Một token có chữ ký hợp lệ vẫn bị từ chối nếu claim `exp` đã qua.

Secret trong playground được sinh mới mỗi lần chạy và chỉ phục vụ học tập. Đừng dùng script này làm auth implementation cho ứng dụng; phần kiểm tra production nằm trong `src/infrastructure/auth/AccessTokenVerifier.ts`.
