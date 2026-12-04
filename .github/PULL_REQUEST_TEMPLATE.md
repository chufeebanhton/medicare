## Thay đổi

<!-- Tóm tắt ngắn gọn bạn đã thêm/sửa gì -->

## Lý do

<!-- Vì sao cần thay đổi này? -->

## Cách kiểm tra

<!-- Liệt kê các bước chạy thử; đính kèm ảnh Before/After nếu sửa giao diện UI -->

<!-- Nếu sửa UI, kéo thả ảnh Before / After vào đây -->

## Liên kết Issue

<!-- Dùng Closes #3, Fixes #12 hoặc Resolves #12 để tự động đóng Issue khi merge -->

Closes #

## Checklist trước khi gửi review

- [ ] Tên nhánh đúng chuẩn `<tiền-tố>/<mô-tả-ngắn>` (`feature/`, `fix/`, `docs/`, `chore/`) hoặc nhánh cá nhân `dev-*`
- [ ] Commit theo Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`) và đã kiểm tra `git diff --check`
- [ ] Không commit file tạm/build/bí mật (`.env`, `dist/`, `node_modules/`, `tsconfig.tsbuildinfo`)
- [ ] Đã chạy `npm run test:client` trong `client/` hoặc `npm run test:server` trong `server/`
