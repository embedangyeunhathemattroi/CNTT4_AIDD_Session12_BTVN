# Changelog

## v0.2 — 2026-12-29

### Thêm

- **Từ chối huỷ lịch đã bắt đầu:** `PATCH /api/bookings/:id/cancel` trả `409`
  nếu lịch có ngày/giờ bắt đầu đã qua so với thời điểm gọi, không đổi trạng
  thái DB.
- **Từ chối huỷ lịch đã huỷ:** gọi huỷ lần 2 cho cùng một lịch trả `409`
  (`Lịch này đã được huỷ trước đó`) thay vì âm thầm trả `200` như trước.

### Không đổi

- Schema dữ liệu, các API khác, giao diện 3 màn hình (`Đặt phòng`, `Phòng
  họp`, `Lịch của tôi`) giữ nguyên theo `AGENTS.md`.
- Dữ liệu có sẵn từ bản 0.1 không bị xoá/sửa.

### Tham khảo

- Plan: `docs/plans/cancel-booking.md`
- Bằng chứng đỏ/xanh, thử bỏ quy tắc, bấm thử trình duyệt: `docs/evidence/`

## v0.1 — 2026-12-29

Bản khởi tạo từ `starter-booking-app` (gói Session 11): đặt phòng đơn/lặp
hằng tuần, huỷ lịch (đổi trạng thái, không điều kiện từ chối), 3 màn hình
theo `AGENTS.md`.
