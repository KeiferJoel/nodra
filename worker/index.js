import { runTask, chat } from './ai.js';
import { validAnalyze, validChat } from './validate.js';

const HEADERS = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: HEADERS });

// Rejects browser requests coming from another website. Non-browser clients send no Origin header.
function sameOrigin(request, env) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    const extra = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
    return new URL(origin).host === new URL(request.url).host || extra.includes(origin);
  } catch {
    return false;
  }
}

const ROUTES = {
  '/api/analyze': [validAnalyze, (env, b) => runTask(env, b)],
  '/api/chat': [validChat, async (env, b) => ({ reply: await chat(env, b) })],
};

export default {
  async fetch(request, env) {
    const route = ROUTES[new URL(request.url).pathname];
    if (!route) return json({ error: 'not_found' }, 404);
    if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
    if (!sameOrigin(request, env)) return json({ error: 'forbidden' }, 403);
    if (!(request.headers.get('content-type') || '').startsWith('application/json')) return json({ error: 'invalid_input' }, 415);

    if (env.RATE_LIMIT) {
      const key = request.headers.get('cf-connecting-ip') || 'unknown';
      if (!(await env.RATE_LIMIT.limit({ key })).success) return json({ error: 'rate_limited' }, 429);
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
      return json(await handler(env, body));
    } catch (e) {
      console.error('ai failed:', e.message); // never log submitted code
      return json({ error: 'ai_failed' }, 500);
    }
  },
};
