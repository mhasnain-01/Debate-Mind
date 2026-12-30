import { useEffect, useRef, useState } from 'react';

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

// Turns microphone speech into text and passes each finished sentence to onText.
export function useSpeechInput(onText) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const recognitionRef = useRef(null);

  useEffect(() => () => recognitionRef.current?.abort(), []);

  function start() {
    const recognition = new Recognition();
    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) onText(event.results[i][0].transcript.trim());
      }
    };
    recognition.onerror = (event) => {
      const messages = {
        'not-allowed': 'Microphone permission was blocked. Allow it in the browser and try again.',
        network: 'Voice input needs an internet connection.',
        'no-speech': 'No speech was heard. Try again.',
      };
      setError(messages[event.error] || 'Voice input stopped. You can type instead.');
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setError('');
    recognition.start();
    setListening(true);
  }

  const stop = () => recognitionRef.current?.stop();

  return { supported: Boolean(Recognition), listening, error, start, stop };
}
