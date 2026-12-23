// Count every upstream attempt, including failed calls and model fallbacks.
// This application budget resets at midnight UTC, independently of Google.
export const DEFAULT_PER_IP = 10;
export const DEFAULT_GLOBAL = 100;
const MAX_LIMIT = 1000; // Bound the size of the single daily record.

export class QuotaError extends Error {
  constructor(code, retryAfter = 0) {
    super(code);
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

function limit(value, fallback) {
  const parsed = value === undefined ? fallback : Number(value);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > MAX_LIMIT) {
    throw new Error('Invalid daily quota configuration');
  }
  return parsed;
}

const hex = bytes => Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');

export async function reserveDailyAttempt(storage, env, ip, clock = () => new Date()) {
  const perIp = limit(env.DAILY_LIMIT_PER_IP, DEFAULT_PER_IP);
  const global = limit(env.GLOBAL_DAILY_LIMIT, DEFAULT_GLOBAL);

  return storage.transaction(async tx => {
    // Evaluate the date inside the transaction, including any conflict retry.
    const now = clock();
    const day = now.toISOString().slice(0, 10);
    const resetAt = Date.parse(`${day}T00:00:00Z`) + 86_400_000;
    const retryAfter = Math.max(1, Math.ceil((resetAt - now.getTime()) / 1000));
    let state = await tx.get('daily');
    if (!state || state.day !== day) {
      state = { day, salt: hex(crypto.getRandomValues(new Uint8Array(32))), total: 0, ips: {} };
    }
    if (state.total >= global) return { allowed: false, code: 'daily_global_limit', retryAfter };

    // Store salted IP fingerprints, never raw IP addresses. Reset the salt daily.
    const fingerprint = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${state.salt}:${ip}`)));
    const used = state.ips[fingerprint] || 0;
    if (used >= perIp) return { allowed: false, code: 'daily_ip_limit', retryAfter };
    state.ips[fingerprint] = used + 1;
    state.total += 1;
    await tx.put('daily', state);
    return { allowed: true };
  });
}

export async function reserveAttempt(env, ip) {
  // Missing/unavailable quota storage must never allow unchecked Gemini calls.
  if (!env.DAILY_QUOTA) throw new QuotaError('quota_unavailable');
  let response, data;
  try {
    const stub = env.DAILY_QUOTA.get(env.DAILY_QUOTA.idFromName('nodra-global-v1'));
    response = await stub.fetch('https://quota.internal/reserve', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ip }),
    });
    data = await response.json();
  } catch {
    throw new QuotaError('quota_unavailable');
  }
  if (response.ok && data?.allowed === true) return;
  if (response.status === 429 && ['daily_global_limit', 'daily_ip_limit'].includes(data?.code)
      && Number.isInteger(data.retryAfter) && data.retryAfter > 0) {
    throw new QuotaError(data.code, data.retryAfter);
  }
  throw new QuotaError('quota_unavailable');
}
