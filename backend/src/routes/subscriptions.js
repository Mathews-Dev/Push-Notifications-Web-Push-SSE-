import { Router } from 'express';
import { deleteSubscription, saveSubscription } from '../db.js';

const router = Router();

router.post('/subscribe', (req, res) => {
  const { userId, subscription } = req.body;
  if (!userId || !subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
    return res.status(400).json({ error: 'userId and a valid push subscription are required' });
  }

  saveSubscription({ userId, ...subscription });
  return res.status(201).json({ message: 'Subscription saved' });
});

router.delete('/subscribe', (req, res) => {
  const { userId, endpoint } = req.body;
  if (!endpoint) return res.status(400).json({ error: 'endpoint is required' });
  deleteSubscription(endpoint, userId);
  return res.status(204).send();
});

export default router;
