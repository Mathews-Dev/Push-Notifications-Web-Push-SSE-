import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { config } from './config.js';

mkdirSync(dirname(config.databasePath), { recursive: true });
const db = new Database(config.databasePath);
db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS subscriptions (
    userId TEXT NOT NULL,
    endpoint TEXT PRIMARY KEY,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);

export function saveSubscription({ userId, endpoint, keys }) {
  db.prepare(`
    INSERT INTO subscriptions (userId, endpoint, p256dh, auth)
    VALUES (@userId, @endpoint, @p256dh, @auth)
    ON CONFLICT(endpoint) DO UPDATE SET userId = @userId, p256dh = @p256dh, auth = @auth
  `).run({ userId, endpoint, p256dh: keys.p256dh, auth: keys.auth });
}

export function getSubscriptions(userId) {
  return db.prepare('SELECT * FROM subscriptions WHERE userId = ?').all(userId);
}

export function deleteSubscription(endpoint, userId) {
  const result = userId
    ? db.prepare('DELETE FROM subscriptions WHERE endpoint = ? AND userId = ?').run(endpoint, userId)
    : db.prepare('DELETE FROM subscriptions WHERE endpoint = ?').run(endpoint);
  return result.changes > 0;
}
