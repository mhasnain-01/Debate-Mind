const PARTS = [['logic', 'Logic', 30], ['evidence', 'Evidence', 30], ['rebuttal', 'Rebuttal', 25], ['clarity', 'Clarity', 15]];

export default function ScoreCard({ round }) {
  return (
    <div className="rounded-xl bg-paper p-4">
      <p className="font-display text-2xl font-bold">{round.total}<span className="text-base text-ink/50"> / 100</span></p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {PARTS.map(([key, label, max]) => (
          <div key={key}>
            <div className="flex justify-between text-xs">
              <span>{label}</span><span>{round.scores[key]}/{max}</span>
            </div>
            <div className="h-2 rounded bg-ink/10">
              <div className="h-2 rounded bg-brand" style={{ width: `${(round.scores[key] / max) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm"><strong className="text-emerald-700">Strength:</strong> {round.strength}</p>
      <p className="text-sm"><strong className="text-amber-700">Improve:</strong> {round.improvement}</p>
    </div>
  );
}
