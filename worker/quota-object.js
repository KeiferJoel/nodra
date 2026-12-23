import { DurableObject } from 'cloudflare:workers';
import { reserveDailyAttempt } from './quota.js';

// One globally addressed, SQLite-backed object serializes reservations.
// No submitted code, chat history, or raw IP addresses are persisted here.
export class DailyQuota extends DurableObject {
  async fetch(request) {
    if (request.method !== 'POST' || new URL(request.url).pathname !== '/reserve') {
      return new Response(null, { status: 404 });
    }
    try {
      const { ip } = await request.json();
      if (typeof ip !== 'string' || !ip || ip.length > 128) return new Response(null, { status: 400 });
      const result = await reserveDailyAttempt(this.ctx.storage, this.env, ip);
      return Response.json(result, { status: result.allowed ? 200 : 429 });
    } catch {
      console.error('Daily quota storage unavailable');
      return Response.json({ allowed: false, code: 'quota_unavailable' }, { status: 503 });
    }
  }
}
