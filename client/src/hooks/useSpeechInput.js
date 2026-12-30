import { useEffect, useRef, useState } from 'react';

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

// Turns speech into text. onText gets the live text while the person is still speaking.
export function useSpeechInput(onText) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const recognitionRef = useRef(null);

  // abort() stops the microphone and ignores any words still on the way.
  function abort() {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    recognition.onresult = recognition.onerror = recognition.onend = null;
    recognition.abort();
    recognitionRef.current = null;
    setListening(false);
  }

  useEffect(() => () => recognitionRef.current?.abort(), []);

  function start() {
    const recognition = new Recognition();
    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.interimResults = true; // send words while the person is still speaking
    recognition.onresult = (event) => {
      let text = '';
      for (let i = 0; i < event.results.length; i++) text += event.results[i][0].transcript;
      onText(text.trim());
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

  return { supported: Boolean(Recognition), listening, error, start, stop, abort };
}