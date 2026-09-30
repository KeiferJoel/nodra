import { fileURLToPath } from 'node:url';
import path from 'node:path';
import dotenv from 'dotenv';
dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import routes from './routes/ai.js';
import { limiter } from './middleware/rateLimit.js';

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));
app.use('/api', limiter, routes);

// Serve the built client in production
const dist = fileURLToPath(new URL('../client/dist', import.meta.url));
app.use(express.static(dist));
app.get(/^\/(?!api).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));

app.use((err, _req, res, _next) => {
  res.status(err.status === 400 || err.type === 'entity.too.large' ? 400 : 500).json({ error: 'request_failed' });
});

const port = process.env.PORT || 8787;
app.listen(port, () => console.log(`Nodra API listening on :${port}`));