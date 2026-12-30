import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export default function History() {
  const [debates, setDebates] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.debates().then(setDebates).catch((e) => setError(e.message));
  }, []);

  async function remove(id) {
    if (!window.confirm('Delete this debate?')) return;
    try {
      await api.deleteDebate(id);
      setDebates((list) => list.filter((d) => d.id !== id));
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-bold">Practice history</h1>
      {error && <p role="alert" className="text-red-800">{error}</p>}
      {debates?.length === 0 && <p>No debates yet. <Link className="underline" to="/">Start one</Link></p>}
      {debates?.map((d) => (
        <div key={d.id} className="card flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{d.topic}</p>
            <p className="text-sm text-ink/60">
              {new Date(d.created_at).toLocaleString()} · {d.side} · {d.roundsDone}/{d.total_rounds} rounds
              {d.average !== null && ` · average ${d.average}`}
            </p>
          </div>
          <Link to={`/${d.finished ? 'result' : 'debate'}/${d.id}`} className="btn-light">{d.finished ? 'View' : 'Continue'}</Link>
          <button type="button" className="btn-light" onClick={() => remove(d.id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}
