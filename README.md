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
| `DAILY_LIMIT_PER_IP` | AI requests per IP per day (default `60`) |
| `GLOBAL_DAILY_LIMIT` | AI requests per day across all users (default `1000`) |

## Security
- The API key lives only on the server.
- Requests are validated (language, task, 20,000 character limit) and rate limited per minute, per IP per day, and globally per day.
- Cross-site browser requests to the API are rejected; a strict Content-Security-Policy is sent with every page.
- Model output is type-checked and size-capped before reaching the browser, and submitted code is wrapped in a random delimiter to resist prompt injection.
- Code and conversations are never stored. Code is sent to Google Gemini for processing.

## Deploy (Cloudflare Workers)
1. `npm install`, then `npx wrangler login`.
2. `npm run deploy` builds the client and publishes the Worker together with its static files.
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
