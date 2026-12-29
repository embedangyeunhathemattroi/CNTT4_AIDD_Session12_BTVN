# Hướng dẫn đưa app lên mạng (GitHub Codespaces, Render, hoặc Replit)

App gồm 1 server Node (`server/index.js`) vừa phục vụ API vừa phục vụ file
tĩnh đã build (`dist/`). Chỉ cần 1 web service, không cần dịch vụ riêng cho
frontend.

## Yêu cầu

- Node.js >= 22.13.0 (dùng `node:sqlite`, cần bản Node này trở lên).
- Repo đã public trên GitHub (Render cần quyền đọc repo để build).

## Bước làm trên GitHub Codespaces (không cần tạo tài khoản mới)

Dùng luôn tài khoản GitHub đang có. Repo đã có sẵn `.devcontainer/devcontainer.json`
(Node 22, tự `npm install` + `npm run build`, tự mở cổng công khai).

1. Mở trang repo trên GitHub: `https://github.com/embedangyeunhathemattroi/CNTT4_AIDD_Session12_CancelBooking`
2. Bấm nút xanh **`<> Code`** → tab **Codespaces** → **Create codespace on main**.
3. Đợi vài phút để Codespace dựng xong (cài Node 22 + chạy `npm install` + `npm run build`
   tự động) — sẽ mở ra 1 cửa sổ VS Code chạy trên trình duyệt.
4. Trong ô **Terminal** phía dưới, gõ: `npm start` rồi Enter.
5. Khi thấy `App listening on port 5191`: mở tab **PORTS** (cạnh tab Terminal),
   thấy dòng cổng `5191` → bấm icon 🌐 (globe) ở cột **Local Address** để mở,
   hoặc bấm phải vào dòng đó → **Open in Browser**.
6. Link hiện ra trên thanh địa chỉ (dạng `https://xxxxx-5191.app.github.dev`)
   chính là link công khai — copy gửi lại cho tôi.

**Nếu lần sau quay lại thấy link không chạy:** vào lại repo → tab **Code →
Codespaces**, bấm **Resume** codespace cũ (đừng tạo codespace mới, link sẽ
đổi), rồi gõ lại `npm start` trong Terminal.

## Bước làm trên Render (miễn phí, có web UI, không cần CLI)

1. Đăng nhập https://render.com bằng tài khoản GitHub.
2. **New** → **Web Service** → chọn đúng repo này.
3. Điền cấu hình:
   - **Branch:** `main`
   - **Runtime:** Node
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Instance Type:** Free là đủ cho bài tập.
4. Không cần khai báo biến môi trường nào thêm — server tự đọc `PORT` do
   Render cấp (`process.env.PORT`, xem `server/index.js`), mặc định cổng
   `5191` chỉ dùng khi chạy local.
5. Bấm **Create Web Service**. Render tự build và chạy `npm start`
   (= `node server/index.js`). Chờ log hiện `App listening on port ...`.
6. Mở URL Render cấp (dạng `https://<tên-service>.onrender.com`), vào thẳng
   trang `Đặt phòng họp` là app đã chạy.

## Bước làm trên Replit (ít bước điền form hơn Render)

Repo đã có sẵn `.replit` và `replit.nix` nên không cần tự điền Build/Start
Command.

1. Đăng nhập https://replit.com bằng tài khoản GitHub.
2. Bấm **Create App** (hoặc **+**) → chọn **Import from GitHub**.
3. Dán link repo này, chọn nhánh `main`, bấm **Import**.
4. Đợi Replit tải xong, bấm nút **Run** to màu ở trên cùng.
5. Lần đầu sẽ hơi lâu (cài `node_modules` + build frontend). Khi log hiện
   `App listening on port 5191` là xong.
6. Cửa sổ xem trước (Webview) bên phải tự mở link public dạng
   `https://<tên-repl>.<username>.repl.co`. Nếu không tự mở, tìm tab
   **Networking**/**Webview** hoặc icon 🌐 ở thanh trên để lấy link đó.

**Nếu Run báo lỗi liên quan `node:sqlite` hoặc "unsupported Node version":**
mở tab **Shell**, gõ `node --version` để xem bản đang chạy. Nếu dưới
`22.13.0`: mở file `replit.nix`, xác nhận dòng `pkgs.nodejs_22` còn đó; nếu
Replit báo không tìm thấy gói đó, thử đổi thành `pkgs.nodejs-22_x` hoặc tìm
"Node.js" trong tab **Dependencies** (icon hộp vuông bên trái) và chọn bản
22 trở lên, rồi bấm Run lại.

## Lưu ý về dữ liệu (SQLite file)

- DB là 1 file SQLite (`server/data.db`, tạo tự động lần chạy đầu, xem
  `server/db.js`). Gói Free của Render dùng ổ đĩa tạm: **dữ liệu sẽ mất khi
  service bị redeploy hoặc restart sau một thời gian không hoạt động**.
- Với quy mô bài tập, đây là giới hạn chấp nhận được, chỉ cần biết trước để
  không ngạc nhiên khi dữ liệu demo "reset" về seed ban đầu.
- Nếu cần dữ liệu bền hơn: thêm **Render Disk** (mục *Disks* khi tạo service,
  mount vào ví dụ `/var/data`), rồi đặt biến môi trường `DB_PATH=/var/data/data.db`.

## Kiểm tra sau khi deploy

- `GET https://<tên-service>.onrender.com/api/health` → `{"ok":true}`.
- Vào `Lịch của tôi`, xác nhận thấy đúng dữ liệu bản 0.1 (phòng Sen/Trúc/Mai,
  các lịch mẫu của `Nam`).
- Bấm thử 1 lượt các tiêu chí trong `docs/plans/cancel-booking.md` trên chính
  URL vừa deploy (không chỉ test ở máy), rồi điền lại vào
  `docs/evidence/verification.md` cột "Trên mạng".

## Gắn tag sau khi deploy

Deploy đúng commit đã gắn tag `v0.2` (không deploy commit sau đó mà quên cập
nhật tag). Nếu phát hiện lỗi sau khi deploy và phải sửa, tạo commit mới rồi
**di chuyển tag** `v0.2` sang commit đó (`git tag -f v0.2`, `git push -f origin v0.2`)
thay vì để tag trỏ sai.

## Quay lại bản 0.1 nếu cần

Trên Render: đổi **Branch** đang deploy từ `main` sang tag/commit `v0.1`
(Render cho chọn theo commit SHA), hoặc tạo service mới trỏ vào tag đó.
Ở máy: `git checkout v0.1 && npm install && npm start`.
