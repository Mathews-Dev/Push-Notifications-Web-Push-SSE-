import express from 'express';
import cors from 'cors';
import webpush from 'web-push';
import { config, validateConfig } from './config.js';
import subscriptionsRouter from './routes/subscriptions.js';
import notificationsRouter from './routes/notifications.js';

validateConfig();
webpush.setVapidDetails(config.vapidSubject, config.vapidPublicKey, config.vapidPrivateKey);

const app = express();
app.use(cors({ origin: config.frontendOrigin }));
app.use(express.json({ limit: '16kb' }));
app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api', subscriptionsRouter);
app.use('/api', notificationsRouter);
app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(config.port, () => console.log(`Push API listening on http://localhost:${config.port}`));
