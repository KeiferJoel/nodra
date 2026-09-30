<p align="center"><img src="client/public/favicon.svg" width="64" alt="Nodra"></p>
<h1 align="center">Nodra</h1>
<p align="center"><strong>Better code. Fewer problems.</strong><br>An open-source AI tool to analyze, understand and improve your code.</p>



**Live demo:** https://nodra.onrender.com/

## Features
- **Analyze** – find bugs, bad practices and suspicious code
- **Explain** – understand unfamiliar code quickly
- **Improve** – readability, structure and maintainability suggestions
- **Fix** – get a corrected version of your code, then apply it in one click
- Focused follow-up questions about the current code
- No accounts, no login, no database. Your code isn't stored permanently.

## Tech stack
React · Vite · Tailwind CSS · Monaco Editor · Node.js · Express · COFFEE (too much!!!!)

## Installation
```bash
git clone https://github.com/KeiferJoel/nodra.git
cd nodra
npm run install:all
# Create a .env file in the project root with:
# AI_API_KEY=your_gemini_api_key   (get one at https://aistudio.google.com/apikey)
# AI_MODEL=gemini-3.5-flash
```

## Environment variables
| Variable | Description |
| --- | --- |
| `AI_API_KEY` | Google Gemini API key from [AI Studio](https://aistudio.google.com/apikey) (server only) |
| `AI_MODEL` | Gemini model (default `gemini-3.5-flash`). If it is unavailable or over quota, Nodra falls back to `gemini-2.5-flash`, then `gemini-3.1-flash-lite`. |
| `PORT` | API port (default `8787`) |
| `CLIENT_ORIGIN` | Allowed browser origin (default `http://localhost:5173`) |

## Local development
```bash
npm run dev
```
Test your key first with `npm --prefix server run check`.

Client: http://localhost:5173 · API: http://localhost:8787

Production: `npm run build`, serve `client/dist` with any static host, and run `npm start`.

## Usage
Paste code, pick a language, click an action. Use **Copy** or **Apply Fix** on the suggested code, and ask follow-up questions below the results.

## Architecture
The browser never sees the API key. All AI calls go through `server/services/aiService.js`, the only file that knows about the provider, so swapping providers means editing one function. Requests are validated (language, task, 20,000 character limit) and rate limited per IP.

> **Privacy:** Nodra does not store your code. Code you submit is sent to Google's
> Gemini API for processing, so don't paste secrets or private credentials.
> See Google's terms for how they handle API data.

## Contributing
Issues and pull requests are welcome. Keep changes small and focused, and keep the UI in English.

## License
MIT. See [LICENSE](LICENSE).
