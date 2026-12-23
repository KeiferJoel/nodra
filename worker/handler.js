import { runTask, chat } from './ai.js';
import { validAnalyze, validChat } from './validate.js';
import { QuotaError } from './quota.js';

const HEADERS = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { ...HEADERS, ...headers } });

// Rejects browser requests coming from another website. Non-browser clients send no Origin header.
function sameOrigin(request, env) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    const extra = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
    return new URL(origin).origin === new URL(request.url).origin || extra.includes(origin);
  } catch {
    return false;
  }
}

const ROUTES = {
  '/api/analyze': [validAnalyze, (env, b, ip) => runTask(env, b, ip)],
  '/api/chat': [validChat, async (env, b, ip) => ({ reply: await chat(env, b, ip) })],
};

export default {
  async fetch(request, env) {
    const route = ROUTES[new URL(request.url).pathname];
    if (!route) return json({ error: 'not_found' }, 404);
    if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
    if (!sameOrigin(request, env)) return json({ error: 'forbidden' }, 403);
    if ((request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase() !== 'application/json') return json({ error: 'invalid_input' }, 415);

    const ip = request.headers.get('cf-connecting-ip') || 'unknown';
    if (!env.RATE_LIMIT) return json({ error: 'quota_unavailable' }, 503);
    try {
      if (!(await env.RATE_LIMIT.limit({ key: ip })).success) return json({ error: 'rate_limited' }, 429, { 'retry-after': '60' });
    } catch {
      return json({ error: 'quota_unavailable' }, 503);
    }

    let body;
    try {
      const text = await request.text();
      if (text.length > 100_000) throw new Error('too large');
      body = JSON.parse(text);
    } catch {
      return json({ error: 'invalid_input' }, 400);
    }
    const [valid, handler] = route;
    if (!valid(body)) return json({ error: 'invalid_input' }, 400);

    try {
      return json(await handler(env, body, ip));
    } catch (e) {
      if (e instanceof QuotaError) {
        if (e.code === 'quota_unavailable') return json({ error: e.code }, 503);
        return json({ error: e.code }, 429, { 'retry-after': String(e.retryAfter) });
      }
      console.error('AI request failed'); // no provider details, submitted code or chats
      return json({ error: 'ai_failed' }, 500);
    }
  },
};
