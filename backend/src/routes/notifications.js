import { Router } from 'express';
import webpush from 'web-push';
import { deleteSubscription, getSubscriptions } from '../db.js';

const router = Router();

router.post('/notify', async (req, res) => {
  const { userId, title, body, url = '/' } = req.body;
  if (!userId || !title || !body) return res.status(400).json({ error: 'userId, title and body are required' });

  const subscriptions = getSubscriptions(userId);
  const payload = JSON.stringify({ notification: { title, body, data: { url } } });
  const results = await Promise.allSettled(subscriptions.map(async (subscription) => {
    try {
      // web-push performs the Web Push encryption and signs the request with VAPID.
      await webpush.sendNotification({ endpoint: subscription.endpoint, keys: { p256dh: subscription.p256dh, auth: subscription.auth } }, payload);
      return 'sent';
    } catch (error) {
      if (error.statusCode === 404 || error.statusCode === 410) deleteSubscription(subscription.endpoint);
      throw error;
    }
  }));

  const sent = results.filter((result) => result.status === 'fulfilled').length;
  const removed = results.filter((result) => result.status === 'rejected' && [404, 410].includes(result.reason?.statusCode)).length;
  return res.json({ attempted: subscriptions.length, sent, removed });
});

export default router;
