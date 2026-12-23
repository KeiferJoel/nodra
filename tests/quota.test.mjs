import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reserveDailyAttempt } from '../worker/quota.js';

import { memoryStorage } from './helpers.mjs';

const clock = () => new Date('2026-12-22T12:00:00Z');
const limits = { DAILY_LIMIT_PER_IP: '2', GLOBAL_DAILY_LIMIT: '3' };

test('per-IP cap does not consume global capacity on denial', async () => {
  const storage = memoryStorage();
  assert.equal((await reserveDailyAttempt(storage, limits, '192.0.2.1', clock)).allowed, true);
  assert.equal((await reserveDailyAttempt(storage, limits, '192.0.2.1', clock)).allowed, true);
  const denied = await reserveDailyAttempt(storage, limits, '192.0.2.1', clock);
  assert.deepEqual(denied, { allowed: false, code: 'daily_ip_limit', retryAfter: 43200 });
  assert.equal((await reserveDailyAttempt(storage, limits, '192.0.2.2', clock)).allowed, true);
  assert.equal((await reserveDailyAttempt(storage, limits, '192.0.2.3', clock)).code, 'daily_global_limit');
  assert.equal(storage.records.get('daily').total, 3);
});

test('simultaneous requests respect a single global budget', async () => {
  const storage = memoryStorage();
  const results = await Promise.all(Array.from({ length: 30 }, (_, i) => reserveDailyAttempt(storage, limits, 'ip-' + i, clock)));
  assert.equal(results.filter(r => r.allowed).length, 3);
  assert.equal(results.filter(r => r.code === 'daily_global_limit').length, 27);
});

test('new UTC day replaces prior counters and salt', async () => {
  const storage = memoryStorage();
  const one = { DAILY_LIMIT_PER_IP: '1', GLOBAL_DAILY_LIMIT: '1' };
  await reserveDailyAttempt(storage, one, '192.0.2.1', clock);
  const previous = storage.records.get('daily');
  const next = await reserveDailyAttempt(storage, one, '192.0.2.1', () => new Date('2026-12-23T00:00:00Z'));
  assert.equal(next.allowed, true);
  const current = storage.records.get('daily');
  assert.equal(current.day, '2026-12-23');
  assert.equal(current.total, 1);
  assert.notEqual(current.salt, previous.salt);
  assert.notDeepEqual(Object.keys(current.ips), Object.keys(previous.ips));
  assert.ok(!JSON.stringify(current).includes('192.0.2.1'));
});

test('invalid configuration fails closed', async () => {
  const storage = memoryStorage();
  await assert.rejects(reserveDailyAttempt(storage, { GLOBAL_DAILY_LIMIT: '0' }, 'ip', clock));
  await assert.rejects(reserveDailyAttempt(storage, { GLOBAL_DAILY_LIMIT: '5000' }, 'ip', clock));
  await assert.rejects(reserveDailyAttempt(storage, { DAILY_LIMIT_PER_IP: 'NaN' }, 'ip', clock));
  assert.equal(storage.records.size, 0);
});
