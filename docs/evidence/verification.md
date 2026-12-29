# Bảng kiểm bản 0.2

Link chạy: (điền sau khi deploy xong - xem README.md)
Commit gắn tag v0.2: (điền sau khi tag)

## Đỏ rồi xanh

| Task | Test trượt lúc đỏ (tên, lý do) | Kết quả lúc xanh | `git diff` tệp test trống? |
|---|---|---|---|
| 1. Không huỷ lịch đã bắt đầu | `huỷ lịch đã bắt đầu... bị từ chối 409` trượt: `200 !== 409` (server chưa có luật) — `docs/evidence/red-1.txt` | 10/10 test qua — `docs/evidence/green-1.txt` | Có, trống (xem `git diff acb8719~1 acb8719 -- tests`) |
| 2. Không huỷ lịch đã huỷ | `huỷ lịch đã huỷ (gọi huỷ lần 2)...` trượt: `200 !== 409` (code cũ âm thầm trả 200 khi huỷ lần 2) — `docs/evidence/red-2.txt` | 11/11 test qua — `docs/evidence/green-2.txt` | Có, trống (xem `git diff e89e884~1 e89e884 -- tests`) |

Ghi chú: giữa commit đỏ và commit xanh của mỗi task có thêm 1 commit sửa test
(`d52231b`) để chữa lỗi phụ thuộc thứ tự phát hiện trong lúc làm xanh Task 1
(2 test dùng chung phòng/giờ đè nhau) — xem phần "Chỗ lệch" trong
`delegation-log.md`. Đây là sửa lỗi của chính test, không phải nới lỏng test
để code dễ qua.

## Thử bỏ quy tắc

| Quy tắc tạm bỏ | Test nào trượt | Đã khôi phục? |
|---|---|---|
| Không huỷ lịch đã bắt đầu (đổi điều kiện thành `false && ...`, không commit) | Test 9 `huỷ lịch đã bắt đầu... bị từ chối 409` trượt `200 !== 409` — `docs/evidence/mutation-check.txt` | Có, `git restore server/index.js`, chạy lại 11/11 xanh |

## Thử trên trình duyệt

Dùng Edge thật (Playwright điều khiển `msedge.exe`, không gọi API trực tiếp
trừ bước không còn nút trên UI). Script: `docs/evidence/browser-driver.mjs`,
log đầy đủ: `docs/evidence/browser-check-log.txt`, ảnh: `docs/evidence/screenshots/`.

| Tiêu chí | Ở máy | Trên mạng |
|---|---|---|
| 1. Huỷ thành công lịch sắp tới | Đạt — ảnh `05-cancel-upcoming-success.png`, badge đổi `Đã đặt` → `Đã hủy` | (điền sau khi deploy) |
| 2. [Từ chối] Không huỷ lịch đã bắt đầu | Đạt — ảnh `02-cancel-started-rejected.png`, hiện lỗi "Không thể hủy lịch đã bắt đầu", thẻ vẫn `Đã đặt` | (điền sau khi deploy) |
| 3. [Từ chối] Không huỷ lịch đã huỷ | Đạt — gọi lại API huỷ lần 2 (không còn nút trên UI) trả 409 `{"error":"Lịch này đã được huỷ trước đó"}` | (điền sau khi deploy) |
| 4. [Biên] Bắt đầu đúng lúc huỷ cũng bị coi là đã bắt đầu | Đạt — canh bởi `tests/cancel-rules.test.js` (so sánh `<=`), không lặp lại thủ công trên trình duyệt vì khó bấm đúng giây | (không áp dụng) |
| 5. Dữ liệu bản 0.1 còn dùng được | Đạt — ảnh `01-my-bookings-initial.png` và `06-final-state-after-reload.png`: 2 lịch `Họp nhóm tuần`, `Demo cho khách` của bản 0.1 vẫn hiển thị đúng ngày/giờ/phòng sau mọi thao tác và sau khi tải lại trang | (điền sau khi deploy) |

## Dữ liệu từ bản 0.1

Seed gốc của `starter-booking-app` (3 phòng: Sen, Trúc, Mai; 3 lịch mẫu, trong
đó 2 lịch của `Nam` đã qua ngày tại thời điểm làm bài — dùng chính 2 lịch này
để kiểm tiêu chí "không huỷ lịch đã bắt đầu" bằng dữ liệu thật của bản 0.1,
không cần tạo dữ liệu giả). Không đổi schema, không xoá dòng nào. Xác nhận:
sau toàn bộ thao tác thêm tính năng + bấm thử trên trình duyệt, cả 2 lịch cũ
của `Nam` vẫn còn nguyên trạng thái `Đã đặt` (ảnh `06-final-state-after-reload.png`).

## Cách quay lại bản 0.1

```
git checkout v0.1
npm install
npm run server   # cửa sổ 1
npm run dev       # cửa sổ 2
```

Hoặc trên nhánh `main`: `git revert <các commit feat sau tag v0.1>` nếu chỉ
muốn bỏ tính năng huỷ-có-điều-kiện mà giữ các thay đổi khác (hiện tại không
có thay đổi nào khác ngoài tính năng này).
