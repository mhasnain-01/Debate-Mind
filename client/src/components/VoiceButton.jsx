export default function VoiceButton({ voice, onStart, disabled }) {
  const { supported, listening, error, stop } = voice;

  if (!supported) return <span className="text-sm text-ink/60">Voice input works in Chrome.</span>;

  return (
    <>
      <button type="button" className="btn-light" onClick={listening ? stop : onStart} disabled={disabled}>
        {listening ? '⏹ Stop recording' : '🎤 Speak'}
      </button>
      {listening && <span className="text-sm text-red-700">● Listening… speak now</span>}
      {error && <span role="alert" className="text-sm text-red-700">{error}</span>}
    </>
  );
}