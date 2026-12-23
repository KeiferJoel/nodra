import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/handler.js';
import { reserveDailyAttempt } from '../worker/quota.js';
import { memoryStorage } from './helpers.mjs';

const analyze = { code: 'const x = 1;', language: 'javascript', task: 'analyze' };
const conversation = { code: analyze.code, language: analyze.language, messages: [{ role: 'user', content: 'What is x?' }] };
const clock = () => new Date('2026-12-22T12:00:00Z');
const request = (path = '/api/analyze', body = analyze, headers = {}) =>
  new Request('https://nodra.example' + path, { method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '192.0.2.10', ...headers }, body: JSON.stringify(body) });

function harness(overrides = {}) {
  const storage = memoryStorage();
  let reservations = 0;
  const env = { AI_API_KEY: 'fake-test-key', AI_MODEL: 'gemini-3.5-flash',
    DAILY_LIMIT_PER_IP: '10', GLOBAL_DAILY_LIMIT: '100',
    RATE_LIMIT: { limit: async () => ({ success: true }) }, ...overrides };
  env.DAILY_QUOTA = {
    idFromName: name => name,
    get: () => ({ fetch: async (_url, init) => {
      reservations++;
      const { ip } = JSON.parse(init.body);
      const result = await reserveDailyAttempt(storage, env, ip, clock);
      return Response.json(result, { status: result.allowed ? 200 : 429 });
    } }),
  };
  return { env, storage, reservations: () => reservations };
}

const geminiResponse = text => Response.json({
  candidates: [{ content: { parts: [{ text }] } }],
  usageMetadata: { promptTokenCount: 20, candidatesTokenCount: 10, totalTokenCount: 30 },
});

test('analyze returns existing response shape and records token metrics', async t => {
  const h = harness();
  const log = t.mock.method(console, 'info', () => {});
  const fetch = t.mock.method(globalThis, 'fetch', async () => geminiResponse(JSON.stringify({ summary: 'Looks good' })));
  const response = await worker.fetch(request(), h.env);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).summary, 'Looks good');
  assert.equal(fetch.mock.callCount(), 1);
  assert.equal(h.reservations(), 1);
  assert.equal(log.mock.calls[0].arguments[1].totalTokens, 30);
  assert.ok(!JSON.stringify(log.mock.calls[0].arguments).includes(analyze.code));
});

test('chat shares global quota and returns the original reply shape', async t => {
  const h = harness({ GLOBAL_DAILY_LIMIT: '1' });
  const fetch = t.mock.method(globalThis, 'fetch', async () => geminiResponse('x is 1.'));
  const response = await worker.fetch(request('/api/chat', conversation), h.env);
  assert.deepEqual(await response.json(), { reply: 'x is 1.' });
  const denied = await worker.fetch(request(), h.env);
  assert.equal(denied.status, 429);
  assert.equal(denied.headers.get('retry-after'), '43200');
  assert.equal((await denied.json()).error, 'daily_global_limit');
  assert.equal(fetch.mock.callCount(), 1);
});

test('provider fallback is stopped before an extra paid/quota-consuming attempt', async t => {
  const h = harness({ GLOBAL_DAILY_LIMIT: '1' });
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('error', { status: 429 }));
  const response = await worker.fetch(request(), h.env);
  assert.equal(response.status, 429);
  assert.equal((await response.json()).error, 'daily_global_limit');
  assert.equal(fetch.mock.callCount(), 1);
  assert.equal(h.reservations(), 2);
});

test('fallback succeeds when budget remains, charging both attempts', async t => {
  const h = harness({ GLOBAL_DAILY_LIMIT: '2' });
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async () => ++calls === 1 ? new Response(null, { status: 503 }) : geminiResponse('{"summary":"Fallback"}'));
  const response = await worker.fetch(request(), h.env);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).summary, 'Fallback');
  assert.equal(h.storage.records.get('daily').total, 2);
});

test('network failure also reserves an attempt before fallback', async t => {
  const h = harness({ GLOBAL_DAILY_LIMIT: '1' });
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new Error('network offline'); });
  const response = await worker.fetch(request(), h.env);
  assert.equal(response.status, 429);
  assert.equal(fetch.mock.callCount(), 1);
});

test('missing quota binding fails closed without calling Gemini', async t => {
  const h = harness();
  delete h.env.DAILY_QUOTA;
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new Error('must not call'); });
  const response = await worker.fetch(request(), h.env);
  assert.equal(response.status, 503);
  assert.equal((await response.json()).error, 'quota_unavailable');
  assert.equal(fetch.mock.callCount(), 0);
});

test('quota storage errors fail closed without calling Gemini', async t => {
  const h = harness();
  h.env.DAILY_QUOTA.get = () => { throw new Error('storage offline'); };
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new Error('must not call'); });
  const response = await worker.fetch(request(), h.env);
  assert.equal(response.status, 503);
  assert.equal(fetch.mock.callCount(), 0);
});

test('invalid requests, disallowed origins and minute limits do not use daily quota', async t => {
  const h = harness();
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new Error('must not call'); });
  assert.equal((await worker.fetch(request('/api/analyze', { ...analyze, code: '' }), h.env)).status, 400);
  assert.equal((await worker.fetch(request('/api/analyze', analyze, { origin: 'http://nodra.example' }), h.env)).status, 403);
  assert.equal((await worker.fetch(request('/api/analyze', analyze, { 'content-type': 'application/jsonx' }), h.env)).status, 415);
  h.env.RATE_LIMIT.limit = async () => ({ success: false });
  assert.equal((await worker.fetch(request(), h.env)).status, 429);
  assert.equal(h.reservations(), 0);
  assert.equal(fetch.mock.callCount(), 0);
});
