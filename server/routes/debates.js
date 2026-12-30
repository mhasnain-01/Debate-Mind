import { Router } from 'express';
import { judgeRound } from '../services/ai.js';

const MIN_WORDS = 20;
const MAX_WORDS = 250;

export function debateRoutes(db) {
  const router = Router();
  const busy = new Set(); // stops the same round being sent twice

  function loadDebate(id) {
    const debate = db.prepare('SELECT * FROM debates WHERE id = ?').get(Number(id));
    if (!debate) return null;
    const rounds = db
      .prepare('SELECT number, argument, result FROM rounds WHERE debate_id = ? ORDER BY number')
      .all(debate.id)
      .map((r) => ({ number: r.number, argument: r.argument, ...JSON.parse(r.result) }));
    return { ...debate, rounds, finished: rounds.length >= debate.total_rounds };
  }

  router.get('/', (req, res) => {
    const ids = db.prepare('SELECT id FROM debates ORDER BY id DESC').all();
    res.json(
      ids.map(({ id }) => {
        const { rounds, ...debate } = loadDebate(id);
        const sum = rounds.reduce((total, r) => total + r.total, 0);
        return { ...debate, roundsDone: rounds.length, average: rounds.length ? Math.round(sum / rounds.length) : null };
      })
    );
  });

  router.post('/', (req, res) => {
    const topic = String(req.body?.topic ?? '').trim();
    const { side, rounds } = req.body ?? {};
    if (topic.length < 10 || topic.length > 150) return res.status(400).json({ error: 'Choose a topic first.' });
    if (!['for', 'against'].includes(side)) return res.status(400).json({ error: 'Choose For or Against.' });
    if (![3, 5].includes(rounds)) return res.status(400).json({ error: 'Choose 3 or 5 rounds.' });
    const info = db
      .prepare('INSERT INTO debates (topic, side, total_rounds, created_at) VALUES (?, ?, ?, ?)')
      .run(topic, side, rounds, new Date().toISOString());
    res.status(201).json(loadDebate(info.lastInsertRowid));
  });

  router.get('/:id', (req, res) => {
    const debate = loadDebate(req.params.id);
    if (!debate) return res.status(404).json({ error: 'Debate not found.' });
    res.json(debate);
  });

  router.delete('/:id', (req, res) => {
    db.prepare('DELETE FROM debates WHERE id = ?').run(Number(req.params.id));
    res.status(204).end();
  });

  router.post('/:id/rounds', async (req, res) => {
    const debate = loadDebate(req.params.id);
    if (!debate) return res.status(404).json({ error: 'Debate not found.' });
    if (debate.finished) return res.status(409).json({ error: 'This debate is already finished.' });

    const argument = String(req.body?.argument ?? '').trim();
    const words = argument.split(/\s+/).filter(Boolean).length;
    if (words < MIN_WORDS || words > MAX_WORDS) {
      return res.status(400).json({ error: `Write ${MIN_WORDS} to ${MAX_WORDS} words. You wrote ${words}.` });
    }
    if (busy.has(debate.id)) return res.status(409).json({ error: 'This round is still being judged.' });

    busy.add(debate.id);
    try {
      const result = await judgeRound(debate, argument, { useDemo: req.body.useDemo === true });
      db.prepare('INSERT INTO rounds (debate_id, number, argument, result) VALUES (?, ?, ?, ?)')
        .run(debate.id, debate.rounds.length + 1, argument, JSON.stringify(result));
      res.status(201).json(loadDebate(debate.id));
    } finally {
      busy.delete(debate.id);
    }
  });

  return router;
}
