import { useEffect, useState } from 'react';

// Reads text aloud with the browser's built-in voice.
export function useSpeechOutput() {
  const [speaking, setSpeaking] = useState(false);
  const supported = 'speechSynthesis' in window;

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  function speak(text) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.onend = utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  function stop() {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  return { supported, speaking, speak, stop };
}
