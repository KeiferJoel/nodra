import rateLimit from 'express-rate-limit';

// Env is read at request time because dotenv runs after imports are evaluated.
const allowedOrigins = () =>
  (process.env.ALLOWED_ORIGINS || process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim());

// Blocks browser requests that come from another website. (Non-browser clients can still send requests:
// real bot protection needs a challenge such as Cloudflare Turnstile.)
export function originGuard(req, res, next) {
  const origin = req.get('origin');
  if (!origin) return next();
  try {
    if (new URL(origin).host === req.get('host') || allowedOrigins().includes(origin)) return next();
  } catch { /* malformed Origin */ }
  res.status(403).json({ error: 'forbidden' });
}

export const dailyLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  limit: () => Number(process.env.DAILY_LIMIT_PER_IP) || 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'rate_limited' },
});

// Global daily cap on AI calls, to protect your provider quota and bill from many-IP abuse.
let day = '';
let used = 0;
export function budgetGuard(_req, res, next) {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) { day = today; used = 0; }
  if (++used > (Number(process.env.GLOBAL_DAILY_LIMIT) || 1000)) return res.status(429).json({ error: 'daily_limit' });
  next();
}
