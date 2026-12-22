import { fileURLToPath } from 'node:url';
import path from 'node:path';
import dotenv from 'dotenv';
dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });
import express from 'express';
import helmet from 'helmet';
import routes from './routes/ai.js';
import { limiter } from './middleware/rateLimit.js';
import { originGuard, dailyLimiter, budgetGuard } from './middleware/security.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    useDefaults: false,
    directives: {
      'default-src': ["'self'"],
      'script-src': ["'self'"],
      'style-src': ["'self'", "'unsafe-inline'"], // Monaco injects inline styles
      'img-src': ["'self'", 'data:'],
      'font-src': ["'self'", 'data:'],
      'worker-src': ["'self'", 'blob:'],
      'connect-src': ["'self'"],
      'object-src': ["'none'"],
      'base-uri': ["'self'"],
      'form-action': ["'self'"],
      'frame-ancestors': ["'none'"],
    },
  },
}));
app.use(express.json({ limit: '100kb' }));
app.use('/api', originGuard, limiter, dailyLimiter, budgetGuard, routes);
app.use('/api', (_req, res) => res.status(404).json({ error: 'not_found' }));

// Serve the built client in production
const dist = fileURLToPath(new URL('../client/dist', import.meta.url));
app.use(express.static(dist));
app.get(/^\/(?!api).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));

app.use((err, _req, res, _next) => {
  res.status(err.status === 400 || err.type === 'entity.too.large' ? 400 : 500).json({ error: 'request_failed' });
});

const port = process.env.PORT || 8787;
app.listen(port, () => console.log(`Nodra API listening on :${port}`));
