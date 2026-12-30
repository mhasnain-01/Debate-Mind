import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import ArgumentBox from '../components/ArgumentBox.jsx';
import RoundView from '../components/RoundView.jsx';
import { useSpeechOutput } from '../hooks/useSpeechOutput.js';

export default function Debate() {
  const { id } = useParams();
  const voice = useSpeechOutput();
  const [debate, setDebate] = useState(null);
  const [argument, setArgument] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.debate(id).then(setDebate).catch(setError);
  }, [id]);

  async function send(useDemo = false) {
    setBusy(true);
    setError(null);
    voice.stop();
    try {
      setDebate(await api.sendArgument(id, argument.trim(), useDemo));
      setArgument('');
    } catch (e) {
      setError(e); // the typed text is kept so the student can retry
    }
    setBusy(false);
  }

  if (!debate) return <p>{error ? error.message : 'Loading…'}</p>;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">{debate.topic}</h1>
        <p className="text-sm text-ink/70">
          You argue <strong>{debate.side}</strong> · {debate.rounds.length} of {debate.total_rounds} rounds done
        </p>
      </div>

      {voice.speaking && <button type="button" className="btn-primary fixed right-4 bottom-4 z-10" onClick={voice.stop}>⏹ Stop voice</button>}

      {debate.rounds.map((round) => <RoundView key={round.number} round={round} voice={voice} />)}

      {error && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg bg-red-50 p-3 text-red-800">
          <span>{error.message}</span>
          {error.status === 503 && (
            <button type="button" className="btn-light" onClick={() => send(true)}>Use a sample reply</button>
          )}
        </div>
      )}

      {debate.finished ? (
        <Link to={`/result/${debate.id}`} className="btn-primary">See final result</Link>
      ) : (
        <ArgumentBox value={argument} onChange={setArgument} onSubmit={() => send()} busy={busy} />
      )}
    </div>
  );
}
