import { Router } from 'express';

export function topicRoutes(db) {
  const router = Router();

  router.get('/', (req, res) => {
    res.json(db.prepare('SELECT * FROM topics ORDER BY category, id').all());
  });

  router.post('/', (req, res) => {
    const title = String(req.body?.title ?? '').trim();
    if (title.length < 10 || title.length > 150) {
      return res.status(400).json({ error: 'A topic needs 10 to 150 characters.' });
    }
    const existing = db.prepare('SELECT * FROM topics WHERE title = ? COLLATE NOCASE').get(title);
    if (existing) return res.json(existing);
    const info = db.prepare("INSERT INTO topics (title, category, difficulty) VALUES (?, 'Custom', 'Medium')").run(title);
    res.status(201).json(db.prepare('SELECT * FROM topics WHERE id = ?').get(info.lastInsertRowid));
  });

  return router;
}
