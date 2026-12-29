# Plan: Huỷ lịch đã đặt — thêm quy tắc từ chối

## Tình huống

Bản 0.1 đã có huỷ lịch (`PATCH /api/bookings/:id/cancel`), nhưng chưa có 2 quy tắc
từ chối cần cho người dùng thật:

- Không huỷ lịch **đã bắt đầu** (ngày/giờ bắt đầu đã qua so với thời điểm bấm huỷ).
- Không huỷ lịch **đã huỷ** (gọi huỷ lần 2 cho cùng một lịch).

Hiện tại gọi huỷ lần 2 cho lịch đã `Đã hủy` vẫn trả `200 {ok:true, cancelledIds:[]}` —
im lặng "giả vờ thành công", không đúng ý người dùng và không phân biệt được với
huỷ thật sự thành công.

## Tiêu chí nghiệm thu

1. **Huỷ thành công lịch sắp tới.**
   Làm: tạo lịch vào ngày mai `09:00–10:00`, vào "Lịch của tôi", bấm `Hủy lịch` →
   `Xác nhận hủy`.
   Thấy: trạng thái đổi thành `Đã hủy` ngay trên giao diện; tải lại trang vẫn thấy
   `Đã hủy` (dòng không bị xóa); sang `Phòng họp` lọc đúng ngày đó, khung giờ
   `09:00–10:00` không còn bị chiếm (đặt lại được, trả `201`).

2. **[Từ chối] Không huỷ lịch đã bắt đầu.**
   Làm: có lịch với ngày/giờ bắt đầu đã qua so với hiện tại (ví dụ lịch bắt đầu
   5 phút trước), gọi `PATCH /api/bookings/:id/cancel`.
   Thấy: API trả `409` kèm thông báo lỗi (ví dụ `Không thể hủy lịch đã bắt đầu`);
   trạng thái lịch trong DB vẫn là `booked`; trên giao diện, nút `Hủy lịch` bấm
   xong hiện thông báo lỗi, thẻ vẫn giữ nhãn `Đã đặt` sau khi tải lại trang.

3. **[Từ chối] Không huỷ lịch đã huỷ.**
   Làm: huỷ một lịch sắp tới cho `Đã hủy`, sau đó gọi huỷ lần 2 cho đúng id đó.
   Thấy: lần gọi thứ 2 trả `409` (không còn trả `200` giả vờ thành công như hiện
   tại); `cancelledIds` không chứa thêm id nào; trạng thái vẫn là `Đã hủy`, không
   đổi gì thêm.

4. **[Biên] Lịch bắt đầu đúng vào thời điểm hiện tại được coi là đã bắt đầu.**
   Làm: tạo lịch có giờ bắt đầu đúng bằng "bây giờ" (hoặc 1 phút trước), gọi huỷ.
   Thấy: trả `409` giống trường hợp 2 — ranh giới "đã bắt đầu" dùng so sánh
   `startDateTime <= hiện tại`, không phải `<`.

5. **Không ảnh hưởng hành vi cũ.**
   Làm: gọi huỷ cho `id` không tồn tại; gọi huỷ `scope=following` cho một chuỗi
   lặp có buổi ở quá khứ và buổi ở tương lai.
   Thấy: id không tồn tại vẫn trả `404` như cũ; trong chuỗi `following`, chỉ các
   buổi **chưa bắt đầu và chưa huỷ** được chuyển `Đã hủy`, buổi đã bắt đầu trong
   chuỗi đó giữ nguyên `Đã đặt` (không âm thầm huỷ hộ).

## Giữ dữ liệu đang có

- Không đổi schema (`bookings` đã có cột `status`, `date`, `start_time`). Không
  cần migration, không xoá/sửa dữ liệu bản 0.1 đang có trong `server/data.db`.
- Chỉ thêm điều kiện kiểm tra **trước khi** `UPDATE`, không đổi cấu trúc câu
  lệnh `UPDATE` hiện tại cho nhánh hợp lệ.
- Test dùng ngày/giờ tính theo "hôm nay lúc chạy test" (không hard-code ngày
  tuyệt đối), để không bị trôi thành sai sau này.

## Task

### Task 1 — Từ chối huỷ lịch đã bắt đầu

- **Test cần viết** (`tests/cancel-rules.test.js`):
  - `huỷ lịch đã bắt đầu (giờ bắt đầu 5 phút trước) bị từ chối 409, trạng thái DB không đổi`
  - `huỷ lịch chưa bắt đầu (giờ bắt đầu 5 phút sau) vẫn huỷ được, trả 200`
- **Cách kiểm trên trình duyệt:** tạo 1 lịch với giờ bắt đầu là giờ hiện tại trừ
  5 phút (sửa thẳng trong DB hoặc đặt qua API rồi chỉnh giờ), vào "Lịch của tôi"
  bấm `Hủy lịch` → `Xác nhận hủy`, phải thấy thông báo lỗi và thẻ vẫn `Đã đặt`
  sau khi tải lại trang.

### Task 2 — Từ chối huỷ lịch đã huỷ

- **Test cần viết** (`tests/cancel-rules.test.js`):
  - `huỷ một lịch đang Đã đặt thành công lần đầu (200), huỷ lần 2 cho cùng id bị từ chối 409`
- **Cách kiểm trên trình duyệt:** huỷ 1 lịch trên "Lịch của tôi" (thẻ chuyển
  `Đã hủy`, mất nút `Hủy lịch` — đúng AGENTS.md mục 7). Gọi lại API huỷ cùng id
  bằng tay (ví dụ DevTools/`curl`) để xác nhận trả `409`, vì giao diện không còn
  nút để bấm lần 2.

### Task 3 — Biên: huỷ `scope=following` không được âm thầm huỷ hộ buổi đã bắt đầu

- **Test cần viết** (`tests/cancel-rules.test.js`):
  - `chuỗi lặp có 1 buổi đã bắt đầu + 1 buổi chưa bắt đầu, huỷ "following" chỉ huỷ buổi chưa bắt đầu`
- **Cách kiểm trên trình duyệt:** tạo chuỗi lặp 2 tuần sao cho tuần đầu đã qua
  giờ, tuần sau chưa tới; bấm `Hủy lịch` ở thẻ chưa bắt đầu, chọn `Hủy các buổi
  còn lại`; tải lại trang: buổi đã bắt đầu vẫn `Đã đặt`, buổi còn lại `Đã hủy`.

Làm đủ Task 1 và Task 2 theo đỏ rồi xanh (2 vòng bắt buộc theo đề).

## Ghi chú sau khi làm xong Task 1, 2

Task 3 không cần code riêng: quy tắc Task 1 kiểm trên **đúng lịch bị bấm huỷ**
(không phân biệt scope), và một chuỗi lặp dùng chung `startTime` cho mọi buổi,
chỉ khác `date` cách nhau 7 ngày — nên nếu buổi bị bấm huỷ chưa bắt đầu thì mọi
buổi "theo sau" nó (`date` lớn hơn) chắc chắn cũng chưa bắt đầu. Ngược lại nếu
người dùng bấm huỷ đúng vào buổi đã bắt đầu, request bị chặn 409 ngay từ bước
kiểm tra buổi đó, không vào tới nhánh `following`. Vì vậy không có tình huống
"huỷ theo sau" cần tự lọc thêm buổi đã bắt đầu — để nguyên không thêm code.
