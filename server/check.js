// Quick connection test: npm run check (from the server folder)
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });
const { runTask } = await import('./services/aiService.js');

console.log('Key loaded:', process.env.AI_API_KEY ? 'yes' : 'NO (check .env in the project root)');
try {
  const r = await runTask({ code: 'function add(a, b) { return a - b; }', language: 'javascript', task: 'analyze' });
  console.log('OK:', r.summary || r.issues[0]?.title || 'response received');
} catch (e) {
  console.error('FAILED:', e.message);
}
