import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';

export default function Result() {
  const { id } = useParams();
  const [debate, setDebate] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.debate(id).then(setDebate).catch((e) => setError(e.message));
  }, [id]);

  if (!debate) return <p>{error || 'Loading…'}</p>;
  if (!debate.rounds.length) return <p>No rounds yet. <Link className="underline" to={`/debate/${id}`}>Start arguing</Link></p>;

  const average = Math.round(debate.rounds.reduce((sum, r) => sum + r.total, 0) / debate.rounds.length);
  const counts = {};
  for (const r of debate.rounds) for (const f of r.fallacies) counts[f.type] = (counts[f.type] || 0) + 1;
  const verdict = average >= 75 ? 'Strong debate' : average >= 50 ? 'Good effort' : 'Keep practising';

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-bold">{debate.topic}</h1>

      <div className="card text-center">
        <p className="font-display text-6xl font-bold text-brand">{average}</p>
        <p className="font-semibold">{verdict}</p>
        <p className="text-sm text-ink/60">Average score out of 100 over {debate.rounds.length} round(s), arguing {debate.side}</p>
      </div>

      <div className="card">
        <h2 className="font-semibold">Score by round</h2>
        {debate.rounds.map((r) => (
          <div key={r.number} className="mt-2 flex items-center gap-3 text-sm">
            <span className="w-16">Round {r.number}</span>
            <div className="h-3 flex-1 rounded bg-ink/10">
              <div className="h-3 rounded bg-brand" style={{ width: `${r.total}%` }} />
            </div>
            <span className="w-8 text-right">{r.total}</span>
          </div>
        ))}
      </div>

      <div className="card">
        <h2 className="font-semibold">Fallacies found</h2>
        {Object.keys(counts).length === 0 ? (
          <p className="text-sm text-emerald-700">None. Your reasoning stayed clean.</p>
        ) : (
          <ul className="text-sm">
            {Object.entries(counts).map(([type, n]) => <li key={type}>{type}: {n}</li>)}
          </ul>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="card">
          <h2 className="font-semibold text-emerald-700">Strengths</h2>
          <ul className="list-disc pl-5 text-sm">{[...new Set(debate.rounds.map((r) => r.strength))].map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
        <div className="card">
          <h2 className="font-semibold text-amber-700">Work on</h2>
          <ul className="list-disc pl-5 text-sm">{[...new Set(debate.rounds.map((r) => r.improvement))].map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
      </div>

      <div className="flex gap-3">
        <Link to="/" className="btn-primary">New debate</Link>
        <Link to={`/debate/${debate.id}`} className="btn-light">Review rounds</Link>
      </div>
    </div>
  );
}
