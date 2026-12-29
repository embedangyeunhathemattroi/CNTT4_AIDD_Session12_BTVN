// Script tạm dùng playwright-core + Edge có sẵn trên máy để tự bấm UI thật,
// không gọi API trực tiếp (trừ 1 chỗ không còn nút trên UI để bấm lần 2).
// Chạy: node browser-driver.mjs (cần `npm install playwright-core` ở nơi chạy).
import {mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';

const EDGE_PATH = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const BASE_URL = 'http://localhost:5190';
const SHOT_DIR = new URL('./screenshots/', import.meta.url);
mkdirSync(SHOT_DIR, {recursive: true});

let shotIndex = 0;
async function shot(page, name) {
  shotIndex += 1;
  const file = fileURLToPath(new URL(`${String(shotIndex).padStart(2, '0')}-${name}.png`, SHOT_DIR));
  await page.screenshot({path: file});
  console.log('screenshot:', file);
}

const log = [];
const record = (label, ok, detail) => {
  log.push({label, ok, detail});
  console.log(`${ok ? 'OK' : 'FAIL'} - ${label}${detail ? ' :: ' + detail : ''}`);
};

const nav = (page, label) => page.locator('nav.nav button', {hasText: label});

const browser = await chromium.launch({executablePath: EDGE_PATH, headless: true});
const page = await browser.newPage();

try {
  await page.goto(BASE_URL);
  await nav(page, 'Lịch của tôi').click();
  await page.waitForSelector('h1.page-title');
  await page.waitForTimeout(300);
  await shot(page, 'my-bookings-initial');

  const oldCard = page.locator('.card', {hasText: 'Họp nhóm tuần'});
  record('Dữ liệu bản 0.1 (Họp nhóm tuần, 14/12/2026) còn hiển thị', (await oldCard.count()) > 0);

  await oldCard.getByRole('button', {name: 'Hủy lịch'}).click();
  await page.getByRole('button', {name: 'Xác nhận hủy'}).click();
  await page.waitForTimeout(400);
  await shot(page, 'cancel-started-rejected');
  const errorText = await page.locator('.feedback.error').innerText().catch(() => '');
  record('Huỷ lịch đã bắt đầu bị từ chối, hiện lỗi trên giao diện', errorText.length > 0, errorText);
  const stillBooked = await oldCard.locator('.status-badge.booked').count();
  record('Thẻ "Họp nhóm tuần" vẫn giữ trạng thái Đã đặt sau khi bị từ chối', stillBooked > 0);
  await page.getByRole('button', {name: 'Quay lại'}).click();
  await page.waitForTimeout(200);

  await nav(page, 'Đặt phòng').click();
  await page.waitForSelector('select.form-control');
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const iso = tomorrow.toISOString().slice(0, 10);

  await page.locator('select.form-control').selectOption({index: 1});
  await page.getByPlaceholder('Nhập nội dung cuộc họp').fill('Kiểm thử trình duyệt');
  await page.getByLabel('Ngày đặt phòng').fill(iso);
  const timeInputs = page.locator('input[type="time"]');
  await timeInputs.nth(0).fill('09:00');
  await timeInputs.nth(1).fill('10:00');
  await shot(page, 'booking-form-filled');
  await page.locator('form.booking-form button[type="submit"]').click();
  await page.waitForTimeout(500);
  await shot(page, 'booking-created');
  const createMsg = await page.locator('.feedback.success').innerText().catch(() => '');
  record('Đặt lịch mới cho ngày mai thành công', createMsg.includes('Đã đặt'), createMsg);

  await nav(page, 'Lịch của tôi').click();
  await page.waitForTimeout(300);
  const newCard = page.locator('.card', {hasText: 'Kiểm thử trình duyệt'});
  record('Lịch mới "Kiểm thử trình duyệt" xuất hiện ở Lịch của tôi', (await newCard.count()) > 0);

  await newCard.getByRole('button', {name: 'Hủy lịch'}).click();
  await page.getByRole('button', {name: 'Xác nhận hủy'}).click();
  await page.waitForTimeout(400);
  await shot(page, 'cancel-upcoming-success');
  const cancelledBadge = await newCard.locator('.status-badge.cancelled').count();
  record('Huỷ lịch sắp tới thành công, đổi badge thành Đã hủy', cancelledBadge > 0);

  // Không còn nút "Hủy lịch" trên UI cho thẻ đã huỷ (đúng AGENTS.md mục 7),
  // nên gọi lại đúng request mà nút đó từng gọi, ngay trong trang đang mở.
  const secondCancel = await page.evaluate(async () => {
    const rows = await (await fetch('/api/bookings?owner=Nam')).json();
    const row = rows.find((item) => item.title === 'Kiểm thử trình duyệt');
    const result = await fetch(`/api/bookings/${row.id}/cancel`, {
      method: 'PATCH',
      headers: {'content-type': 'application/json'},
      body: JSON.stringify({scope: 'single'}),
    });
    return {status: result.status, body: await result.json()};
  });
  record('Gọi huỷ lần 2 cho lịch vừa huỷ trả 409', secondCancel.status === 409, JSON.stringify(secondCancel.body));

  await page.reload();
  await nav(page, 'Lịch của tôi').click();
  await page.waitForTimeout(300);
  await shot(page, 'final-state-after-reload');
  const oldCardAfter = await page.locator('.card', {hasText: 'Họp nhóm tuần'}).count();
  const demoCardAfter = await page.locator('.card', {hasText: 'Demo cho khách'}).count();
  record('Sau khi tải lại trang, dữ liệu bản 0.1 (2 lịch cũ của Nam) vẫn còn', oldCardAfter > 0 && demoCardAfter > 0);
} finally {
  await browser.close();
}

const failed = log.filter((item) => !item.ok);
console.log(`\n=== Tổng kết: ${log.length - failed.length}/${log.length} đạt ===`);
if (failed.length > 0) process.exitCode = 1;
