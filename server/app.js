import express from 'express';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { topicRoutes } from './routes/topics.js';
import { debateRoutes } from './routes/debates.js';
import { providerNames } from './services/ai.js';

export function createApp(db) {
  const app = express();
  app.use(express.json({ limit: '20kb' }));

  app.get('/api/status', (req, res) => res.json({ providers: providerNames() }));
  app.use('/api/topics', topicRoutes(db));
  app.use('/api/debates', debateRoutes(db));
  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

  // After "npm run build", the same server also serves the React app.
  const dist = fileURLToPath(new URL('../client/dist', import.meta.url));
  if (existsSync(dist)) {
    app.use(express.static(dist));
    app.use((req, res) => res.sendFile('index.html', { root: dist }));
  }

  app.use((error, req, res, next) => {
    const status = error.status || 500;
    if (status === 500) console.error(error);
    res.status(status).json({ error: status === 500 ? 'Something went wrong on the server.' : error.message });
  });

  return app;
}
