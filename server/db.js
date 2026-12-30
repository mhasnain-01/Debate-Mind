import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const defaultFile = fileURLToPath(new URL('./debatemind.db', import.meta.url));

export function openDatabase(file = defaultFile) {
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS topics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL,
      difficulty TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS debates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic TEXT NOT NULL,
      side TEXT NOT NULL,
      total_rounds INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS rounds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      debate_id INTEGER NOT NULL REFERENCES debates(id) ON DELETE CASCADE,
      number INTEGER NOT NULL,
      argument TEXT NOT NULL,
      result TEXT NOT NULL,
      UNIQUE (debate_id, number)
    );
  `);

  // Fill the topic bank the first time the app runs.
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM topics').get();
  if (count === 0) {
    const topics = JSON.parse(readFileSync(new URL('./data/topics.json', import.meta.url), 'utf8'));
    const insert = db.prepare('INSERT INTO topics (title, category, difficulty) VALUES (?, ?, ?)');
    for (const t of topics) insert.run(t.title, t.category, t.difficulty);
  }
  return db;
}
