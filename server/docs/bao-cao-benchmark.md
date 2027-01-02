# Báo cáo benchmark API MediCare (02/01/2027)

## Tóm tắt
- `GET /doctors` chạy đúng nhưng chậm: tối đa khoảng 57 req/s.
- Nguyên nhân có khả năng nhất: truy vấn con `nearestSlot`.
- 4 API đọc còn lại nhanh: p50 từ 3 ms trở xuống, không lỗi.

## Cách đo
- Công cụ: autocannon, chạy 10 giây, server và database trên cùng một máy.
- Máy đo: Intel Core i9-14900K (24 nhân, 32 luồng), RAM 64 GB, Windows 11 Pro, Node v26.15.0, MySQL 8.4.9
- Lệnh: `npx autocannon -c 10 -d 10 --renderStatusCodes "<url>"`

## Kết quả (10 kết nối)
| API | p50 | Req/s | Lỗi |
|---|---|---|---|
| `GET /doctors` | 175 ms | 57 | 0 |
| `GET /specialties` | < 1 ms | 24.988 | 0 |
| `GET /hospitals` | < 1 ms | 25.028 | 0 |
| `GET /schedule/slots` (cần đăng nhập) | 1 ms | 5.862 | 0 |
| `GET /schedule/workingdays` (cần đăng nhập) | 3 ms | 2.491 | 0 |

### `GET /doctors` theo số kết nối
| Kết nối | p50 | Req/s |
|---|---|---|
| 1 | 95 ms | 11 |
| 10 | 175 ms | 57 |
| 100 | 1741 ms | 57 |

## Ưu điểm
| Nội dung | Bằng chứng |
|---|---|
| Input sai trả về 400 | Bruno |
| Đặt lịch bắt buộc đăng nhập (401) | Bruno |
| Một bệnh nhân không đặt trùng giờ được | Thử gửi đồng thời trên database tạm |
| `/doctors` không lỗi ở 100 kết nối | autocannon, toàn bộ 200 |
| `/specialties`, `/hospitals`, `slots`, `workingdays`: p50 ≤ 3 ms | autocannon, toàn bộ 200 |

## Nhược điểm
| Nội dung | Bằng chứng |
|---|---|
| `/doctors` khoảng 1,7 giây ở 100 kết nối | autocannon |
| Chưa có test tự động cho đặt lịch và khóa (lock) | Chưa có file Vitest |
| Nhiều request Bruno chưa có assertion | File Bruno |

## Issue đề xuất
**perf: GET /doctors chậm**

- Ở 10 kết nối: p50 175 ms, 57 req/s.
- `EXPLAIN ANALYZE`: tổng 155 ms, phần join chỉ 0,4 ms.
- Nguyên nhân có khả năng: truy vấn con `nearestSlot` phải tính cho cả 27 bác sĩ trước khi `LIMIT 10`.
- Hoàn thành khi: p50 dưới ___ ms ở 10 kết nối, response không đổi.
