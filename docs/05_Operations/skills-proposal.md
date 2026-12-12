# Đề xuất bộ skill AI cho nhóm

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-09 | **Chủ sở hữu:** Vỹ

Tài liệu để nhóm quyết định skill nào nên thêm vào repo. Chưa skill nào được thử trong Copilot hoặc Claude Code trên dự án này.
Mục tiêu của nhóm là học, không phải làm ra sản phẩm bóng bẩy. Vì vậy mỗi skill cần trả lời: nó giúp gì, và có làm người học bớt phải tự nghĩ không.

## Skill là gì

Một thư mục có file `SKILL.md` (tên, mô tả và hướng dẫn). AI đọc mô tả để quyết định khi nào dùng. Người dùng cũng gọi được bằng `/tên-skill` trong khung chat. Skill chỉ đổi cách AI làm việc; không thay thế `AGENTS.md`.

## Các skill đề xuất

| Skill | Làm gì | Ai dùng | Ảnh hưởng tới việc học | Đề xuất |
| --- | --- | --- | --- | --- |
| `i-have-adhd-ste` | Trả lời ngắn gọn: tóm tắt trước, ngôn ngữ rõ, ghi mức độ chắc chắn, góp ý thẳng | Mọi người | Tốt: dễ hiểu câu trả lời, biết điều nào AI chưa kiểm chứng | Thêm |
| `think-before-code` | AI hỏi, gợi ý từng bước để bạn tự giải trước khi đưa đáp án | Người mới, khi học khái niệm | Tốt nhất cho mục tiêu học: giữ việc suy nghĩ ở người học | Thêm |
| `context-transfer` | Tóm tắt cuộc trò chuyện dài thành bản bàn giao để dán vào chat mới | Mọi người | Trung tính: tiết kiệm thời gian, không ảnh hưởng việc học | Thêm |
| `feature-brief` | Biến yêu cầu mơ hồ thành bản mô tả ngắn (mục tiêu, hợp đồng, lỗi, test, ngoài phạm vi), rồi chờ xác nhận trước khi viết code | Ai muốn nhờ AI làm tính năng | Có rủi ro: dễ trở thành "AI làm hết". Có lợi: buộc nghĩ về phạm vi và test trước | Nhóm quyết định (xem bên dưới) |
| `context-update` | Sau mỗi tính năng, tìm các tài liệu đã cũ, đề xuất chỉnh sửa và làm mới dòng trạng thái và ngày. Chờ duyệt rồi mới sửa | Người vừa làm xong tính năng | Trung tính: giữ tài liệu khớp với code, mọi thay đổi đều qua duyệt | Nhóm quyết định |

## Câu hỏi cho nhóm về `feature-brief`

`feature-brief` chỉ tạo bản mô tả và dừng lại, chưa viết code. Có 3 cách dùng:

1. **Chỉ để học**: người học tự điền bản mô tả trước (mục tiêu, test đầu tiên), AI chỉ góp ý. Ít tiện nhưng giữ việc học.
2. **Hai bước**: AI tạo bản mô tả, người học sửa và duyệt, rồi mới cho AI viết code, bắt buộc có test thất bại trước.
3. **Không thêm**: để mỗi người tự dùng prompt của mình.

Đề xuất của người soạn: cách 2, và đánh dấu trong PR phần nào do AI viết.

## Không thêm

- `dona`: quá nặng cho nhu cầu hiện tại.
- Nhóm skill Obsidian: chỉ hữu ích nếu dùng Obsidian; dùng cú pháp (wikilink, callout) không hiển thị trên GitHub.

## Vị trí và cách dùng

- Thư mục skill của repo: [TBD: `.claude/skills/` hay `.agents/skills/` hay `.github/skills/`, chờ nhóm xác nhận].
- Copilot trong VS Code: gõ `/` để chọn skill. Claude Code: skill trong `.claude/skills/` chạy bằng `/tên-skill`.
- Thêm skill mới cần PR, ghi rõ mục đích và rủi ro tới việc học như bảng trên.

## Việc cần làm trước khi chốt

- [ ] Chạy thử từng skill trong Copilot (và Claude Code nếu có người dùng).
- [ ] Đọc toàn bộ `SKILL.md` của từng skill để chắc chắn không có gì gây hại hoặc không phù hợp.
- [ ] Chạy thử `feature-brief` với một yêu cầu thật và ghi lại kết quả.
