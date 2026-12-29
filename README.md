**Địa chỉ bản chạy thật:** _(điền sau khi deploy theo `docs/deploy.md`, ví dụ
`https://cntt4-aidd-session12-cancelbooking.onrender.com`)_

# Đặt phòng họp — bản 0.2

App đặt phòng họp: đặt lịch đơn/lặp hằng tuần, huỷ lịch. Bản 0.2 thêm 2 quy
tắc từ chối khi huỷ lịch: **không huỷ lịch đã bắt đầu**, **không huỷ lịch đã
huỷ**. Xem chi tiết: [`CHANGELOG.md`](./CHANGELOG.md).

## Chạy ở máy

Lưu ý: các lệnh dưới đây phải chạy **ngay trong thư mục `booking-app` này**
(nơi có `package.json`), không phải ở thư mục cha `homework-session-12`.

```
npm install
npm test             # chạy toàn bộ test
npm run server       # cửa sổ 1 - API, cổng 5191
npm run dev          # cửa sổ 2 - web, http://localhost:5190
```

Muốn dữ liệu về lại seed ban đầu: tắt server, xoá `server/data.db`, chạy lại.

## Tài liệu bài tập Session 12

- Plan TDD: [`docs/plans/cancel-booking.md`](./docs/plans/cancel-booking.md)
- Nhật ký giao việc: [`docs/delegation-log.md`](./docs/delegation-log.md)
- Bằng chứng đỏ/xanh, thử bỏ quy tắc, bấm thử trình duyệt:
  [`docs/evidence/`](./docs/evidence/) (xem `verification.md` để có bảng tổng hợp)
- Hướng dẫn deploy: [`docs/deploy.md`](./docs/deploy.md)
- Quy ước sản phẩm/giao diện: [`AGENTS.md`](./AGENTS.md)

## Mốc phiên bản

- `v0.1` — bản khởi tạo từ `starter-booking-app`.
- `v0.2` — thêm quy tắc từ chối khi huỷ lịch (bài này).
