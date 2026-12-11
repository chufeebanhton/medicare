# Skills dùng chung cho AI

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-12 | **Chủ sở hữu:** Vỹ

Mỗi thư mục là một skill: `<tên>/SKILL.md`. Skill là một bộ hướng dẫn ngắn để AI làm việc theo cách của nhóm. Skill là tùy chọn, không bắt buộc.

## Có những skill nào

| Skill                 | Làm gì                                                                                                      | Dùng khi                           |
| --------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `feature-brief`     | Biến ý tưởng mơ hồ thành bản brief ngắn (mục tiêu, phạm vi, tên, test trước, điều chưa rõ) | Trước khi code một tính năng   |
| `think-before-code` | AI hỏi và gợi ý để bạn tự nghĩ ra lời giải, rồi mới đưa đáp án                              | Bạn muốn hiểu và tự viết code |
| `context-update`    | Sau khi xong tính năng, tìm tài liệu trong `docs/` đã cũ, đề xuất sửa, chờ bạn duyệt         | Cuối mỗi tính năng              |
| `context-transfer`  | Gói một cuộc trò chuyện dài thành một khối để dán sang chat mới                                  | Chat quá dài                      |
| `i-have-adhd-ste`   | AI trả lời có tóm tắt trước, câu ngắn, kèm nhãn độ chắc chắn                                   | Bạn muốn đọc dễ hơn           |

## Cách làm một tính năng (chuỗi đề xuất)

1. Mở chế độ **Ask**. Gõ `/feature-brief <ý tưởng>`.
2. AI đọc `AGENTS.md` và `docs/PROJECT_ARTIFACTS.md`, kiểm tra `scope-map.md`, in tối đa 5 câu hỏi dạng văn bản. Bạn trả lời ở tin nhắn kế tiếp. Muốn hỏi lại "câu 2 nghĩa là gì?" thì cứ hỏi, không cần hủy.
3. AI in bản brief. Bạn chọn một hướng:
   - **Guide** (mặc định): bạn tự viết code, AI dạy bằng `think-before-code`. Vẫn ở chế độ **Ask**.
   - **Build**: AI viết code. Chuyển sang chế độ **Agent**.
   - **Change** để sửa brief, hoặc **Stop**.
4. Xong tính năng: cập nhật tài liệu theo chuỗi dưới đây.

### Cập nhật tài liệu sau khi xong tính năng

Chạy `/context-update` sau commit code cuối cùng và trước khi mở PR. Không cần `git add`: skill đọc cả thay đổi chưa commit lẫn các commit trong nhánh.

1. Hoàn thành code và test, rồi commit (`feat: ...` hoặc `fix: ...`).
2. Gõ `/context-update`. Có thể thêm một mô tả ngắn, một khoảng commit hoặc số PR, nhưng không bắt buộc. AI cập nhật `origin/main`, chọn mốc so sánh, nói rõ mốc đó và hỏi bạn xác nhận. Sau đó AI đọc các file đã đổi, chọn tài liệu bị ảnh hưởng và in bảng đề xuất. Chưa sửa gì.
3. Đọc bảng đề xuất rồi duyệt. AI chỉ sửa tài liệu bạn đã duyệt. Tài liệu của người khác: AI ghi thay đổi cần sửa vào phần "Cần chủ sở hữu duyệt" thay vì sửa.
4. Commit phần sửa tài liệu thành một commit riêng (`docs: ...`) để người duyệt PR xem code và tài liệu tách nhau.
5. Đẩy nhánh, mở PR, và dán mục "Cần chủ sở hữu duyệt" vào mô tả PR.

Sửa code sau khi PR bị góp ý thì chạy lại `/context-update`. Chạy lại an toàn vì mọi thay đổi đều qua bước duyệt.

## Đặt skill ở đâu

- Bản chính nằm ở `.agents/skills/` (GitHub Copilot và Codex đọc thư mục này).
- Claude Code đọc `.claude/skills/`. Người dùng Claude Code chép các thư mục sang đó, giữ bản chép ngoài git. Chỉ sửa tay một bản.
- Gõ `/<tên-skill>` trong khung chat.

## Chưa kiểm chứng

- **[Chưa test]** Mọi giao diện Copilot có hiện skill khi gõ `/` hay không, kể cả chế độ Ask.
- **[Chưa test]** Skill có chạy đúng với mô hình nhỏ hoặc tự động hay không. Nếu AI quên làm theo, gõ lại lệnh.
- Chỉ `context-update` có dòng `disable-model-invocation: true`. Các skill khác có thể được AI tự gọi.
- Báo cho Vỹ nếu một skill chạy sai, kèm đoạn chat bằng `context-transfer`.

## Quy tắc

- Skill không tự commit, không tự đẩy code, không thêm thư viện.
- Sửa skill thì sửa `SKILL.md` ở đây, sau đó nhờ Tuấn merge như mọi PR.
