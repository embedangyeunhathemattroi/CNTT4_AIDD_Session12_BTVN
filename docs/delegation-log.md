# Nhật ký giao việc: bản 0.2

Bối cảnh: không tìm được repo "bản 0.1" cũ nào trên máy có đủ tag `v0.1` +
đã phát hành (các thư mục đặt phòng cũ đều là bài tập lớp/so sánh, không phải
sản phẩm triển khai). Theo đúng fallback của đề bài, dựng bản 0.1 mới từ
`starter-booking-app` (gói Session 11), commit, gắn tag `v0.1`
(commit `c4d630c`), rồi làm tiếp toàn bộ quy trình TDD bên dưới trong cùng một
phiên làm việc với agent.

| Task | Lời giao (tóm tắt) | Agent làm gì | Tôi kiểm bằng cách | Chỗ agent làm lệch, tôi xử lý | Commit |
|---|---|---|---|---|---|
| Khởi tạo v0.1 | Copy `starter-booking-app`, init git, cài đặt, chạy test gốc, tạo repo GitHub, gắn tag `v0.1` | Thực hiện đúng; tạo repo GitHub ở chế độ private theo mặc định của `gh repo create` | Hỏi lại người dùng có muốn public không (vì bài nộp cần chấm được) — người dùng chọn public | Repo tạo private thay vì public ngay từ đầu — đã sửa bằng `gh repo edit --visibility public` | `c4d630c` |
| Plan | Đọc AGENTS.md + code hiện tại, viết `docs/plans/cancel-booking.md` với ≥4 tiêu chí (≥2 từ chối) và 2-4 task TDD, nêu cách giữ dữ liệu cũ | Viết đủ 5 tiêu chí (1 happy path, 2 từ chối, 1 biên, 1 hồi quy) và 3 task | Đọc lại plan, thấy hợp lý, không cần sửa trước khi commit | Không có | `82311ae` |
| Task 1 — đỏ | Chỉ viết test "không huỷ lịch đã bắt đầu", chạy `npm test`, báo test nào trượt và vì sao | Viết `tests/cancel-rules.test.js` (2 test), chạy test, test "đã bắt đầu" trượt đúng `200 !== 409` | Đọc log, xác nhận lý do trượt là thiếu luật, không phải lỗi cú pháp | Không có | `00e98f4` |
| Task 1 — xanh | Viết code cho qua, không sửa test | Phát hiện 2 test trong file dùng chung phòng + giờ đè nhau khiến test "chưa bắt đầu" ăn theo tác dụng phụ (phòng được giải phóng) của test "đã bắt đầu" — chỉ lộ ra sau khi thêm luật mới | Yêu cầu sửa test trước (đổi `roomId`), commit riêng một commit `test:` để tách khỏi commit `feat:`, rồi mới viết code | **Có lệch**: nếu không bắt lỗi này, bản xanh sẽ dựa trên một test có lỗi phụ thuộc thứ tự — đã sửa test độc lập trước khi viết code, giữ nguyên quy tắc "không sửa test ở bước xanh" (test được sửa ở một commit riêng *trước* bước xanh) | test fix `d52231b`, feat `acb8719` |
| Task 2 — đỏ | Chỉ viết test "không huỷ lịch đã huỷ", chạy `npm test` | Thêm 1 test gọi huỷ 2 lần, trượt đúng `200 !== 409` (code cũ âm thầm "giả vờ thành công") | Đọc log, xác nhận | Không có | `eb449a4` |
| Task 2 — xanh | Viết code cho qua, không sửa test | Thêm điều kiện `existing.status !== 'booked' → 409`, dọn nhánh `else` thừa | Kiểm `git diff -- tests` trống giữa 2 commit, chạy lại 11/11 xanh | Không có | `e89e884` |
| Task 3 (phân tích) | Xem xét quy tắc "huỷ các buổi còn lại" có cần lọc buổi đã bắt đầu không | Phân tích: chuỗi lặp dùng chung giờ, buổi "theo sau" luôn ở ngày tương lai nếu buổi gốc chưa bắt đầu → quy tắc Task 1 đã đủ chặn, không cần code riêng | Đọc lý giải, đồng ý không thêm code thừa | Không có | `12fc877` |
| Thử bỏ quy tắc | Tạm tắt điều kiện "đã bắt đầu" (không commit), chạy `npm test`, xem test nào trượt, rồi `git restore` | Đổi `if (isBookingStarted(...))` thành `if (false && isBookingStarted(...))`, chạy test → test 9 trượt đúng, các test khác không liên quan vẫn xanh. Khôi phục bằng `git restore server/index.js`, chạy lại 11/11 xanh | Xem log trượt, xem `git status` sạch sau khi khôi phục | Không có | (không commit, chỉ log `669e268`) |
| Thử trên trình duyệt | Bấm tay từng tiêu chí kể cả case từ chối, kiểm dữ liệu bản 0.1 còn dùng được | Dựng server+dev, dùng Playwright điều khiển Edge thật (không có `chromium-cli`/Chromium sẵn trên máy nên dùng `playwright-core` trỏ tới `msedge.exe`) để bấm UI thật: huỷ lịch cũ đã qua ngày (bị từ chối), đặt lịch mới rồi huỷ (thành công), gọi lại huỷ lần 2 (bị từ chối, không còn nút trên UI nên gọi đúng request đó qua `fetch` trong chính trang đang mở) | Xem 6 ảnh chụp màn hình + log console, đối chiếu đúng nội dung lỗi/badge | Nút "Hủy lịch" khi bị từ chối vẫn giữ modal mở (không tự đóng) — không phải lỗi, chỉ cần thêm bước bấm "Quay lại" trong kịch bản bấm thử | không áp dụng (không sửa code) |
| Phát hành | `npm test` + `npm run build` qua, viết `CHANGELOG.md`, viết `docs/deploy.md`, deploy, gắn tag `v0.2` | Xem phần release bên dưới | | | |

## Công cụ AI dùng trong phiên này

Claude Code (agent chính), tự viết test/code/plan theo lời giao ở trên;
dùng `playwright-core` + Edge có sẵn trên máy để bấm thử UI thật (không phải
công cụ gọi API).
