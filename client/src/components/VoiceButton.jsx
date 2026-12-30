import { useSpeechInput } from '../hooks/useSpeechInput.js';

export default function VoiceButton({ onText, disabled }) {
  const { supported, listening, error, start, stop } = useSpeechInput(onText);

  if (!supported) return <span className="text-sm text-ink/60">Voice input works in Chrome.</span>;

  return (
    <>
      <button type="button" className="btn-light" onClick={listening ? stop : start} disabled={disabled}>
        {listening ? '⏹ Stop recording' : '🎤 Speak'}
      </button>
      {error && <span role="alert" className="text-sm text-red-700">{error}</span>}
    </>
  );
}
