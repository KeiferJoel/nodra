# Nodra

**Better code. Fewer problems.** An AI tool to analyze, explain, improve and fix code.

Proprietary software. All rights reserved. See [LICENSE](LICENSE).

## Stack
React · Vite · Tailwind CSS · Monaco Editor · Node.js · Express · Google Gemini API

## Local development
```bash
npm run install:all
# Create a .env file in the project root (never commit it):
#   AI_API_KEY=your_gemini_api_key
#   AI_MODEL=gemini-3.5-flash
npm run dev
```
Check your key with `npm --prefix server run check`. Client: http://localhost:5173 · API: http://localhost:8787

## Environment variables
| Variable | Description |
| --- | --- |
| `AI_API_KEY` | Gemini API key (server only) |
| `AI_MODEL` | Gemini model; falls back to other models on 404/429/500/503 |
| `PORT` | API port (default `8787`) |
| `ALLOWED_ORIGINS` | Extra allowed browser origins, comma-separated (same-origin is always allowed) |
| `DAILY_LIMIT_PER_IP` | Cloudflare: Gemini attempts per IP per UTC day (default `10`) |
| `GLOBAL_DAILY_LIMIT` | Cloudflare: total Gemini attempts per UTC day (default `100`) |

## Security
- The API key lives only on the server.
- Requests are validated (language, task, 20,000 character limit). The Cloudflare Worker enforces its per-minute limit and reserves the daily budget before every Gemini attempt, including fallback attempts and timeouts.
- Cross-site browser requests to the API are rejected; a strict Content-Security-Policy is sent with every page.
- Model output is type-checked and size-capped before reaching the browser, and submitted code is wrapped in a random delimiter to resist prompt injection.
- Nodra does not persist submitted code or conversations. Code is sent to Google Gemini for processing. On the free API tier, Google may use inputs and outputs to improve its services; never submit private code, credentials, or personal data. See [Gemini API terms](https://ai.google.dev/gemini-api/terms).

## Cloudflare daily quota and observability

- `DAILY_QUOTA` is a SQLite-backed Durable Object with one shared reservation counter and per-IP counters. The migration and binding are declared in `wrangler.jsonc`; no new secret or paid add-on is required on the Workers Free plan, subject to its platform limits.
- Change the two daily variables in `wrangler.jsonc` as needed (integer range 1–1000). Defaults are conservative starting values, not Google's actual quota. Both API routes share this budget. Each attempted upstream request counts once, including a failed or timed-out attempt. Denied/invalid requests do not consume the daily budget. If quota storage fails or is missing, the Worker refuses to call Gemini.
- The budget resets at midnight UTC. A per-day salted IP fingerprint is used for the per-IP count; the active daily record is replaced on the next reservation after midnight. No raw IP or user code is saved by the quota object. An IP may be shared by multiple users. This is abuse protection, not user authentication or a dollar/token spending cap.
- `429` responses distinguish `daily_ip_limit` and `daily_global_limit` and include `Retry-After` in seconds. A `503 quota_unavailable` response indicates a quota service/configuration failure. The existing frontend displays its normal error state.
- With Worker observability enabled, `gemini_attempt` logs report the model, status, and available token counts for successful responses without logging prompt or response text. Failed calls may not report token usage. Provider dashboards remain the source for billing/quota information.
- Before deploying, compare these limits with your actual [Google AI Studio usage](https://aistudio.google.com/usage) and keep free-tier regional, age, and data restrictions in mind. This phase does not add age or region access controls; do not treat it as a complete compliance or anti-bot solution.

## Tests (Node.js 22+)

Run `npm test` from the project root. Tests exercise quota reservation, UTC rollover, concurrent requests and provider fallback behavior using mocked storage and Gemini responses; they do not use a real API key or consume Gemini quota. They do not replace a Wrangler staging smoke test.

## Deploy (Cloudflare Workers)
1. `npm install`, then `npx wrangler login`.
2. Run `npm test`, build and test with `npm run dev:cf`, then `npm run deploy` builds the client and publishes the Worker and its static files. The first deployment of the quota binding applies the SQLite Durable Object migration.
3. `npx wrangler secret put AI_API_KEY` and paste your Gemini key. Never put the key in code or in `wrangler.jsonc`.
4. Optional: add a custom domain in the dashboard (Workers, nodra, Settings, Domains & Routes).

Local Worker development: create `.dev.vars` in the project root (never commit it):
```
AI_API_KEY=your_gemini_api_key
ALLOWED_ORIGINS=http://localhost:5173
```
then run `npm run dev:cf`. The Express server in `server/` is the previous Render setup; delete it once Cloudflare is verified.

## Pixel art
Sprites in `client/public/pixel/` come from third-party packs. Confirm their licenses allow commercial use and modification before launch.
