import express from 'express';
import path from 'node:path';
import { createIncidentRouter } from './incident.routes.js';

export function createApp(repository, { staticDir, databaseReady = () => true, logger = console } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));
  app.get('/api/health', (_req, res) => {
    const ready = databaseReady();
    res.status(ready ? 200 : 503).json({ status: ready ? 'ok' : 'unavailable' });
  });
  app.use('/api/incidents', (_req, res, next) => {
    if (!databaseReady()) return res.status(503).json({ message: 'Database unavailable. Try again shortly.' });
    next();
  }, createIncidentRouter(repository));
  app.use('/api', (_req, res) => res.status(404).json({ message: 'API endpoint not found.' }));

  // Production: serve the compiled React app from Express (same origin).
  if (staticDir) {
    app.use(express.static(staticDir));
    app.get('/', (_req, res) => res.sendFile(path.join(staticDir, 'index.html')));
  }
  app.use((_req, res) => res.status(404).json({ message: 'Page not found.' }));
  // Express 5 forwards rejected async route promises here.
  app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'Malformed JSON.' });
    if (error.type === 'entity.too.large') return res.status(413).json({ message: 'Request body is too large.' });
    if (error.name === 'ValidationError') return res.status(400).json({ message: 'Incident data is invalid.' });
    logger.error(error);
    res.status(500).json({ message: 'Unexpected server error. Please try again.' });
  });
  return app;
}
