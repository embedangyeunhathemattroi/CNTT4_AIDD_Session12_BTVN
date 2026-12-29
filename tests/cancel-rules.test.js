import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

const pad = (n) => String(n).padStart(2, '0');

function partsAt(date) {
  return {
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  };
}

function bookAroundNow(offsetMinutesStart) {
  const start = new Date(Date.now() + offsetMinutesStart * 60 * 1000);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const startParts = partsAt(start);
  const endParts = partsAt(end);
  return {date: startParts.date, startTime: startParts.time, endTime: endParts.time};
}

test('huỷ lịch đã bắt đầu (bắt đầu 5 phút trước) bị từ chối 409, trạng thái DB không đổi', async () => {
  const slot = bookAroundNow(-5);
  const created = await app.book({title: 'Đã bắt đầu', ...slot});
  assert.equal(created.status, 201);
  const target = (await app.listBookings()).find((item) => item.title === 'Đã bắt đầu');

  const response = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(response.status, 409);

  const after2 = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(after2.status, 'booked');
});

test('huỷ lịch chưa bắt đầu (bắt đầu 5 phút nữa) vẫn huỷ được, trả 200', async () => {
  const slot = bookAroundNow(5);
  const created = await app.book({roomId: 2, title: 'Chưa bắt đầu', ...slot});
  assert.equal(created.status, 201);
  const target = (await app.listBookings()).find((item) => item.title === 'Chưa bắt đầu');

  const response = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(response.status, 200);

  const after2 = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(after2.status, 'cancelled');
});

test('huỷ lịch đã huỷ (gọi huỷ lần 2) bị từ chối 409', async () => {
  const slot = bookAroundNow(10);
  const created = await app.book({roomId: 3, title: 'Huỷ hai lần', ...slot});
  assert.equal(created.status, 201);
  const target = (await app.listBookings()).find((item) => item.title === 'Huỷ hai lần');

  const first = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(first.status, 200);

  const second = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(second.status, 409);
  assert.deepEqual(second.body.cancelledIds ?? [], []);

  const after2 = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(after2.status, 'cancelled');
});
