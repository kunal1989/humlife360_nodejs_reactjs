import { useCallback, useEffect, useRef, useState } from 'react';
import { useSpeechInput } from './useSpeechInput';

// Tries to find a browser voice that matches the requested language.
// Browsers expose different voices; we pick the closest match available.
const pickVoice = (lang) => {
  const voices = window.speechSynthesis?.getVoices?.() || [];
  const languagePrefix = lang.split('-')[0]; // e.g. "hi" from "hi-IN"

  return (
    voices.find((voice) => voice.lang === lang) ||
    voices.find((voice) => voice.lang.startsWith(languagePrefix)) ||
    null
  );
};

// Hook for text-to-speech: makes the assistant speak out loud.
export function useSpeechAssistant({ onSpeakEnd } = {}) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const voicesReadyRef = useRef(false);

  // Check once on mount whether this browser supports speech synthesis.
  useEffect(() => {
    setSpeechSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);

    const loadVoices = () => {
      voicesReadyRef.current = window.speechSynthesis.getVoices().length > 0;
    };

    loadVoices();
    // Voices may load asynchronously after the page opens.
    window.speechSynthesis?.addEventListener('voiceschanged', loadVoices);

    return () => {
      window.speechSynthesis?.removeEventListener('voiceschanged', loadVoices);
      window.speechSynthesis?.cancel();
    };
  }, []);

  // Speaks the given text and returns a Promise that resolves when finished.
  const speak = useCallback(
    (text, lang = 'en-US') =>
      new Promise((resolve) => {
        if (!text || !window.speechSynthesis) {
          resolve();
          return;
        }

        // Cancel any speech already playing before starting new speech.
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.15;
        utterance.pitch = 1;
        utterance.lang = lang;

        const voice = pickVoice(lang);
        if (voice) {
          utterance.voice = voice;
        }

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => {
          setIsSpeaking(false);
          onSpeakEnd?.();
          resolve();
        };
        utterance.onerror = () => {
          setIsSpeaking(false);
          resolve();
        };

        window.speechSynthesis.speak(utterance);
      }),
    [onSpeakEnd]
  );

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  }, []);

  return {
    speechSupported,
    isSpeaking,
    speak,
    stopSpeaking,
  };
}

// Hook for speech-to-text: listens to the user's microphone.
// Wraps useSpeechInput with clearer names for the assistant UI.
export function useVoiceAssistant({ onFinalResult, onError, onEnd, lang = 'en-US' }) {
  const { isSupported, isListening, transcript, startListening, stopListening } = useSpeechInput({
    onResult: onFinalResult,
    onError,
    onEnd,
    lang,
  });

  return {
    listenSupported: isSupported,
    isListening,
    transcript,
    startListening,
    stopListening,
  };
}
