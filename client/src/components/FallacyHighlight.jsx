// Shows the student's text with each faulty sentence marked.
export default function FallacyHighlight({ text, fallacies }) {
  const lower = text.toLowerCase();
  const ranges = fallacies
    .map((f) => {
      const start = lower.indexOf(f.quote.toLowerCase());
      return { start, end: start + f.quote.length, types: [f.type] };
    })
    .filter((r) => r.start >= 0)
    .sort((a, b) => a.start - b.start);

  // Join ranges that overlap, so no word is printed twice.
  const merged = [];
  for (const range of ranges) {
    const last = merged.at(-1);
    if (last && range.start < last.end) {
      last.end = Math.max(last.end, range.end);
      last.types.push(...range.types);
    } else {
      merged.push(range);
    }
  }

  const parts = [];
  let position = 0;
  merged.forEach((r, i) => {
    parts.push(text.slice(position, r.start));
    parts.push(
      <mark key={i} className="rounded bg-amber-200 px-1" title={r.types.join(', ')}>
        {text.slice(r.start, r.end)}
        <sup className="ml-1 font-semibold text-amber-900">{[...new Set(r.types)].join(', ')}</sup>
      </mark>
    );
    position = r.end;
  });
  parts.push(text.slice(position));

  return <p className="leading-loose whitespace-pre-wrap">{parts}</p>;
}
