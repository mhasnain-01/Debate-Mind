import { useRef } from 'react';
import VoiceButton from './VoiceButton.jsx';
import { useSpeechInput } from '../hooks/useSpeechInput.js';

export const countWords = (text) => text.split(/\s+/).filter(Boolean).length;

export default function ArgumentBox({ value, onChange, onSubmit, busy }) {
  const words = countWords(value);
  const valid = words >= 20 && words <= 250;
  const textBefore = useRef(''); // what was in the box before speaking
  const voice = useSpeechInput((spoken) => onChange(`${textBefore.current} ${spoken}`.trim()));

  function startVoice() {
    textBefore.current = value;
    voice.start();
  }

  return (
    <form
      className="card space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!valid || busy) return;
        voice.abort(); // otherwise late words would fill the box again
        onSubmit();
      }}
    >
      <label htmlFor="argument" className="font-semibold">Your argument</label>
      <textarea
        id="argument"
        className="field min-h-36"
        placeholder="State your claim, give a reason, then support it with an example or fact."
        value={value}
        onChange={(event) => onChange(event.target.value)}
        readOnly={voice.listening}
        disabled={busy}
      />
      <div className="flex flex-wrap items-center gap-3">
        <VoiceButton voice={voice} onStart={startVoice} disabled={busy} />
        <span className={`text-sm ${valid ? 'text-emerald-700' : 'text-ink/60'}`}>{words} words (20 to 250)</span>
        <button type="submit" className="btn-primary ml-auto" disabled={!valid || busy}>
          {busy ? 'Judging…' : 'Send argument'}
        </button>
      </div>
    </form>
  );
}