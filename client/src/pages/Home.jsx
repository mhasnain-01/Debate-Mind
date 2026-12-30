import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import TopicCard from '../components/TopicCard.jsx';

export default function Home() {
  const navigate = useNavigate();
  const [topics, setTopics] = useState([]);
  const [category, setCategory] = useState('All');
  const [topic, setTopic] = useState('');
  const [custom, setCustom] = useState('');
  const [side, setSide] = useState('for');
  const [rounds, setRounds] = useState(3);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.topics().then(setTopics).catch((e) => setError(e.message));
  }, []);

  const categories = ['All', ...new Set(topics.map((t) => t.category))];
  const shown = category === 'All' ? topics : topics.filter((t) => t.category === category);

  async function addTopic(event) {
    event.preventDefault();
    try {
      const added = await api.addTopic(custom);
      setTopics(await api.topics());
      setTopic(added.title);
      setCategory(added.category);
      setCustom('');
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }

  async function start() {
    setBusy(true);
    try {
      const debate = await api.startDebate({ topic, side, rounds });
      navigate(`/debate/${debate.id}`);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  const choice = (active) => (active ? 'btn-primary' : 'btn-light');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Practise debating. Spot weak logic.</h1>
        <p className="mt-2 text-ink/70">Pick a topic and a side. The AI argues against you and coaches you after every round.</p>
      </div>

      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">{error}</p>}

      <div className="flex flex-wrap gap-2" aria-label="Topic categories">
        {categories.map((c) => (
          <button key={c} type="button" className={choice(c === category)} onClick={() => setCategory(c)}>{c}</button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((t) => (
          <TopicCard key={t.id} topic={t} selected={t.title === topic} onSelect={setTopic} />
        ))}
      </div>

      <form onSubmit={addTopic} className="flex flex-wrap gap-2">
        <input className="field flex-1" placeholder="Or type your own topic" value={custom} maxLength={150}
          onChange={(e) => setCustom(e.target.value)} />
        <button className="btn-light" disabled={custom.trim().length < 10}>Add topic</button>
      </form>

      <div className="card sticky bottom-3 flex flex-wrap items-center gap-4 shadow-lg">
        <div className="flex gap-2">
          <button type="button" className={choice(side === 'for')} onClick={() => setSide('for')}>For</button>
          <button type="button" className={choice(side === 'against')} onClick={() => setSide('against')}>Against</button>
        </div>
        <div className="flex gap-2">
          {[3, 5].map((n) => (
            <button key={n} type="button" className={choice(rounds === n)} onClick={() => setRounds(n)}>{n} rounds</button>
          ))}
        </div>
        <span className="min-w-0 flex-1 text-sm text-ink/70">{topic || 'Select a topic to begin.'}</span>
        <button type="button" className="btn-primary" disabled={!topic || busy} onClick={start}>Start debate</button>
      </div>
    </div>
  );
}
