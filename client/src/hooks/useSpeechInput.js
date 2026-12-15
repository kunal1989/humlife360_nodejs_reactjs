import { useCallback, useEffect, useRef, useState } from 'react';

// Returns the browser's SpeechRecognition API, or null if unavailable.
// Speech recognition requires HTTPS or localhost for security reasons.
const getSpeechRecognition = () => {
  if (typeof window === 'undefined') {
    return null;
  }

  const hostname = window.location.hostname;
  const isLocalHost =
    hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
  const isSecureContext = window.isSecureContext || isLocalHost;
  if (!isSecureContext) {
    return null;
  }

  // Chrome uses webkitSpeechRecognition; other browsers may use SpeechRecognition.
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
};

// These errors are common and temporary — the caller can retry listening.
const RETRYABLE_ERRORS = new Set(['no-speech', 'aborted', 'network']);

// React hook that wraps the browser Speech Recognition API.
export function useSpeechInput({ onResult, onError, onEnd, lang = 'en-US' } = {}) {
  const recognitionRef = useRef(null);
  const onResultRef = useRef(onResult);
  const onErrorRef = useRef(onError);
  const onEndRef = useRef(onEnd);
  const gotFinalResultRef = useRef(false);
  const pendingFinalRef = useRef('');
  const debounceTimerRef = useRef(null);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(false);

  // Keep callback refs up to date so event handlers always use the latest version.
  useEffect(() => {
    onResultRef.current = onResult;
    onErrorRef.current = onError;
    onEndRef.current = onEnd;
  }, [onEnd, onError, onResult]);

  // Create the SpeechRecognition instance when the language changes.
  useEffect(() => {
    const SpeechRecognition = getSpeechRecognition();
    if (!SpeechRecognition) {
      setIsSupported(false);
      return undefined;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang;
    recognition.continuous = false; // Stop after one spoken phrase.
    recognition.interimResults = true; // Show partial text while user is still speaking.

    recognition.onresult = (event) => {
      // Keep interim (in-progress) and final (confirmed) speech separate.
      // Mixing them produces garbled text like "please pleases please save it".
      let interimTranscript = '';
      let finalChunk = '';

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const piece = result[0].transcript;
        if (result.isFinal) {
          finalChunk += piece;
        } else {
          interimTranscript += piece;
        }
      }

      if (finalChunk.trim()) {
        pendingFinalRef.current = `${pendingFinalRef.current} ${finalChunk}`.trim();
      }

      setTranscript(`${pendingFinalRef.current} ${interimTranscript}`.trim());

      // Wait briefly so Chrome can append more final chunks before we process the answer.
      if (finalChunk.trim()) {
        if (debounceTimerRef.current) {
          window.clearTimeout(debounceTimerRef.current);
        }

        debounceTimerRef.current = window.setTimeout(() => {
          debounceTimerRef.current = null;
          const text = pendingFinalRef.current.trim();
          pendingFinalRef.current = '';

          if (text.length > 0) {
            gotFinalResultRef.current = true;
            onResultRef.current?.(text);
          }
        }, 300);
      }
    };

    recognition.onerror = (event) => {
      const errorCode = event.error || 'speech_recognition_error';
      setIsListening(false);

      // Ignore retryable errors; onend will fire and the caller can restart.
      if (RETRYABLE_ERRORS.has(errorCode)) {
        return;
      }

      onErrorRef.current?.(errorCode);
    };

    recognition.onend = () => {
      setIsListening(false);
      // Tell the caller whether we got a final answer or timed out.
      onEndRef.current?.({ gotResult: gotFinalResultRef.current });
    };

    recognitionRef.current = recognition;
    setIsSupported(true);

    return () => {
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current);
      }
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      recognition.stop();
      recognitionRef.current = null;
    };
  }, [lang]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current) {
      return false;
    }

    gotFinalResultRef.current = false;
    pendingFinalRef.current = '';
    setTranscript('');

    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    try {
      recognitionRef.current.start();
      setIsListening(true);
      return true;
    } catch {
      setIsListening(false);
      onErrorRef.current?.('speech_start_failed');
      return false;
    }
  }, []);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) {
      return;
    }

    try {
      recognitionRef.current.stop();
    } catch {
      // Ignore stop errors when recognition is already inactive.
    }
    setIsListening(false);
  }, []);

  return {
    isSupported,
    isListening,
    transcript,
    startListening,
    stopListening,
  };
}
