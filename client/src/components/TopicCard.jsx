export default function TopicCard({ topic, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(topic.title)}
      aria-pressed={selected}
      className={`cursor-pointer rounded-xl border p-4 text-left transition ${
        selected ? 'border-brand bg-brand/10 ring-2 ring-brand/30' : 'border-ink/10 bg-white hover:border-brand'
      }`}
    >
      <span className="block text-xs text-ink/60">{topic.category} · {topic.difficulty}</span>
      <span className="mt-1 block font-semibold">{topic.title}</span>
    </button>
  );
}
