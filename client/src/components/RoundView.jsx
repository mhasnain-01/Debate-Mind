import FallacyHighlight from './FallacyHighlight.jsx';
import ScoreCard from './ScoreCard.jsx';

export default function RoundView({ round, voice }) {
  return (
    <section className="card space-y-4">
      <h2 className="font-display text-lg font-bold">Round {round.number}</h2>
      <div>
        <p className="text-xs font-semibold text-ink/60">YOU</p>
        <FallacyHighlight text={round.argument} fallacies={round.fallacies} />
      </div>
      {round.fallacies.length === 0 ? (
        <p className="text-sm text-emerald-700">No logical fallacy found.</p>
      ) : (
        <ul className="space-y-1 text-sm">
          {round.fallacies.map((f, i) => (
            <li key={i}><strong>{f.type}:</strong> {f.explanation}</li>
          ))}
        </ul>
      )}
      <div className="rounded-xl border-l-4 border-accent bg-amber-50 p-4">
        <p className="text-xs font-semibold text-ink/60">
          OPPONENT {round.source === 'Demo' && '(demo sample, not AI)'}
        </p>
        <p>{round.reply}</p>
        {voice?.supported && (
          <button type="button" className="btn-light mt-2" onClick={() => voice.speak(round.reply)}>🔊 Read aloud</button>
        )}
      </div>
      <ScoreCard round={round} />
    </section>
  );
}
