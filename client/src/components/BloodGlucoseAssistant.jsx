/**
 * HumLi AI Voice Assistant for the Blood Glucose form.
 *
 * Flow: event type → glucose value → date → time → notes → confirm → save
 * The assistant speaks each question, listens for an answer, then moves to the next step.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ASSISTANT_LANGUAGES,
  DEFAULT_ASSISTANT_LANGUAGE,
} from '../constants/assistantLanguages';
import {
  buildConfirmSummary,
  buildEventPrompt,
  getStepLabel,
  processAssistantStep,
} from '../utils/bloodGlucoseAssistant';
import { getAssistantMessages } from '../utils/assistantMessages';
import { useSpeechAssistant, useVoiceAssistant } from '../hooks/useSpeechAssistant';
import '../styles/BloodGlucoseAssistant.css';

const ASSISTANT_NAME = 'HumLi';
const PROGRESS_STEPS = ['event', 'value', 'date', 'time', 'notes', 'confirm'];
// Short pause after speaking before opening the mic again (avoids mic/speaker conflict).
const LISTEN_RESTART_DELAY_MS = 150;

function BloodGlucoseAssistant({
  events, // List of event types from the API (Fasting, Post Meal, etc.)
  form, // Current form values — assistant updates these as user speaks
  onFormUpdate, // Callback to update parent form state
  onSaveRequest, // Callback to save the form when user confirms
  disabled = false, // True while form is submitting
  loadingEvents = false, // True while event types are loading from API
}) {
  // --- UI state ---
  const [active, setActive] = useState(false); // Is the assistant session running?
  const [step, setStep] = useState('idle'); // Current step: event, value, date, time, notes, confirm
  const [messages, setMessages] = useState([]); // Chat history shown in the UI
  const [assistantError, setAssistantError] = useState('');
  const [language, setLanguage] = useState(DEFAULT_ASSISTANT_LANGUAGE);

  // --- Refs for values needed inside async speech callbacks ---
  // Refs avoid stale closures: callbacks always read the latest value.
  const formRef = useRef(form);
  const stepRef = useRef(step);
  const activeRef = useRef(active);
  const languageRef = useRef(language);
  const isProcessingRef = useRef(false); // True while handling a spoken answer
  const handleUserSpeechRef = useRef(async () => {});
  const resumeListeningRef = useRef(() => {});
  const restartTimerRef = useRef(null);
  const lastProcessedSpeechRef = useRef({ text: '', at: 0 });

  const assistantMessages = useMemo(() => getAssistantMessages(language), [language]);

  // Keep refs in sync whenever state changes.
  useEffect(() => {
    formRef.current = form;
  }, [form]);

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  // Adds a message bubble to the chat (role is 'assistant' or 'user').
  const addMessage = useCallback((role, text) => {
    setMessages((prev) => [...prev, { id: `${Date.now()}-${prev.length}`, role, text }]);
  }, []);

  // Returns true if the assistant should still be listening for input.
  const shouldKeepListening = useCallback(() => {
    return (
      activeRef.current &&
      stepRef.current !== 'idle' &&
      stepRef.current !== 'done' &&
      !isProcessingRef.current
    );
  }, []);

  // Handles microphone/speech errors from the browser.
  const handleSpeechError = useCallback(
    (speechError) => {
      // User denied mic permission — stop completely.
      if (speechError === 'not-allowed') {
        setAssistantError(assistantMessages.micRequired);
        setStep('idle');
        setActive(false);
        return;
      }

      if (speechError === 'audio-capture') {
        setAssistantError(assistantMessages.micRequired);
        return;
      }

      // Other errors: show a message and try listening again.
      setAssistantError(assistantMessages.hearRetry);
      resumeListeningRef.current();
    },
    [assistantMessages]
  );

  // Called when the browser stops listening (timeout or user finished speaking).
  const handleListeningEnd = useCallback(
    ({ gotResult } = {}) => {
      // If we got an answer, handleUserSpeech will take over. Otherwise retry.
      if (gotResult || !shouldKeepListening()) {
        return;
      }
      resumeListeningRef.current();
    },
    [shouldKeepListening]
  );

  // Text-to-speech hook (assistant speaks out loud).
  const { speechSupported, isSpeaking, speak, stopSpeaking } = useSpeechAssistant();
  // Speech-to-text hook (listens to user's microphone).
  const { listenSupported, isListening, transcript, startListening, stopListening } =
    useVoiceAssistant({
      onFinalResult: (text) => handleUserSpeechRef.current(text),
      onError: handleSpeechError,
      onEnd: handleListeningEnd,
      lang: language,
    });

  // Opens the microphone again after a short delay.
  // Uses a timer ref so multiple restart calls don't stack up.
  const resumeListening = useCallback(() => {
    if (!shouldKeepListening() || isSpeaking) {
      return;
    }

    if (restartTimerRef.current) {
      window.clearTimeout(restartTimerRef.current);
    }

    stopListening();
    restartTimerRef.current = window.setTimeout(() => {
      restartTimerRef.current = null;
      if (shouldKeepListening() && !isSpeaking) {
        startListening();
      }
    }, LISTEN_RESTART_DELAY_MS);
  }, [isSpeaking, shouldKeepListening, startListening, stopListening]);

  // Clean up pending restart timer when component unmounts.
  useEffect(
    () => () => {
      if (restartTimerRef.current) {
        window.clearTimeout(restartTimerRef.current);
      }
    },
    []
  );

  useEffect(() => {
    resumeListeningRef.current = resumeListening;
  }, [resumeListening]);

  // Speaks a message to the user, then opens the mic for their answer.
  const promptAndListen = useCallback(
    async (text, nextStep) => {
      if (nextStep) {
        setStep(nextStep);
        stepRef.current = nextStep;
      }

      addMessage('assistant', text);
      stopListening();
      await speak(text, languageRef.current);

      window.setTimeout(() => {
        if (activeRef.current && nextStep !== 'done') {
          resumeListeningRef.current();
        }
      }, LISTEN_RESTART_DELAY_MS);
    },
    [addMessage, speak, stopListening]
  );

  // Called when the user finishes speaking — processes their answer for the current step.
  const handleUserSpeech = useCallback(
    async (spokenText) => {
      if (!activeRef.current || stepRef.current === 'idle' || stepRef.current === 'done') {
        return;
      }

      const trimmed = spokenText.trim();
      if (!trimmed) {
        return;
      }

      // Ignore duplicate processing of the same phrase (can happen with speech API).
      const now = Date.now();
      if (
        trimmed === lastProcessedSpeechRef.current.text &&
        now - lastProcessedSpeechRef.current.at < 2000
      ) {
        return;
      }
      lastProcessedSpeechRef.current = { text: trimmed, at: now };

      isProcessingRef.current = true;
      stopListening();
      addMessage('user', trimmed);
      setAssistantError('');

      const result = processAssistantStep(
        stepRef.current,
        trimmed,
        events,
        formRef.current,
        languageRef.current
      );

      // Answer was not understood — ask again on the same step.
      if (!result.ok) {
        isProcessingRef.current = false;
        await promptAndListen(result.message, stepRef.current);
        return;
      }

      // Apply any form field updates from the spoken answer.
      if (result.updates) {
        onFormUpdate(result.updates);
        formRef.current = { ...formRef.current, ...result.updates };
      }

      // User confirmed save on the final step.
      if (result.confirmed === true) {
        setStep('done');
        stepRef.current = 'done';
        addMessage('assistant', result.message);
        stopListening();
        await speak(result.message, languageRef.current);
        onSaveRequest();
        setActive(false);
        isProcessingRef.current = false;
        return;
      }

      // User said no on the confirm step.
      if (stepRef.current === 'confirm' && result.confirmed === false) {
        isProcessingRef.current = false;
        await promptAndListen(result.message, 'confirm');
        return;
      }

      // After notes, show a summary and ask for confirmation.
      if (result.nextStep === 'confirm') {
        const summary = buildConfirmSummary(formRef.current, languageRef.current);
        isProcessingRef.current = false;
        await promptAndListen(summary, 'confirm');
        return;
      }

      // Move to the next step and ask the next question.
      isProcessingRef.current = false;
      await promptAndListen(result.message, result.nextStep);
    },
    [addMessage, events, onFormUpdate, onSaveRequest, promptAndListen, speak, stopListening]
  );

  useEffect(() => {
    handleUserSpeechRef.current = handleUserSpeech;
  }, [handleUserSpeech]);

  // Starts a new assistant session from the first step.
  const startAssistant = useCallback(async () => {
    if (!listenSupported || disabled || events.length === 0) {
      return;
    }

    setActive(true);
    setAssistantError('');
    setMessages([]);
    setStep('event');
    stepRef.current = 'event';
    lastProcessedSpeechRef.current = { text: '', at: 0 };

    const intro = `${assistantMessages.intro(ASSISTANT_NAME)} ${buildEventPrompt(events, language)}`;
    await promptAndListen(intro, 'event');
  }, [
    assistantMessages,
    disabled,
    events,
    language,
    listenSupported,
    promptAndListen,
  ]);

  // Stops the assistant and resets everything.
  const stopAssistant = useCallback(() => {
    stopListening();
    stopSpeaking();
    isProcessingRef.current = false;
    setActive(false);
    setStep('idle');
  }, [stopListening, stopSpeaking]);

  // Explains why the Start button might be disabled.
  const disabledReason = useMemo(() => {
    if (loadingEvents) {
      return 'Loading blood glucose options...';
    }
    if (disabled) {
      return 'Please wait...';
    }
    if (!listenSupported) {
      return 'Voice input is not supported in this browser. Use Chrome, Edge, or Safari on desktop/mobile.';
    }
    if (events.length === 0) {
      return 'Blood glucose event types could not be loaded. Check API/database setup.';
    }
    return '';
  }, [disabled, events.length, listenSupported, loadingEvents]);

  // Status line shown under the assistant name (speaking, listening, current step, etc.).
  const statusText = useMemo(() => {
    if (disabledReason) {
      return disabledReason;
    }
    if (!speechSupported) {
      return 'Voice playback is not supported in this browser.';
    }
    if (isSpeaking) {
      return assistantMessages.speaking(ASSISTANT_NAME);
    }
    if (isListening) {
      return assistantMessages.listening;
    }
    if (active) {
      return `Step: ${getStepLabel(step)}`;
    }
    return assistantMessages.startHint;
  }, [
    active,
    assistantMessages,
    disabledReason,
    isListening,
    isSpeaking,
    speechSupported,
    step,
  ]);

  const currentStepIndex = PROGRESS_STEPS.indexOf(step);
  const isStartDisabled = disabled || !listenSupported || events.length === 0;

  return (
    <section className="bg-assistant">
      <div className="bg-assistant__header">
        <div className="bg-assistant__identity">
          <img src="/images/humli.png" alt={ASSISTANT_NAME} className="bg-assistant__avatar" />
          <div>
            <p className="bg-assistant__name">{ASSISTANT_NAME} AI Assistant</p>
            <p className="bg-assistant__status">{statusText}</p>
          </div>
        </div>

        <div className="bg-assistant__controls">
          {/* Language must be chosen before starting — locked during active session */}
          <label className="bg-assistant__language">
            <span>Language</span>
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              disabled={active}
            >
              {ASSISTANT_LANGUAGES.map((option) => (
                <option key={option.code} value={option.code}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <div className="bg-assistant__actions">
            {!active ? (
              <button
                type="button"
                className="bg-assistant__btn bg-assistant__btn--primary"
                onClick={startAssistant}
                disabled={isStartDisabled}
                title={disabledReason || undefined}
              >
                Start AI Assistant
              </button>
            ) : (
              <button
                type="button"
                className="bg-assistant__btn bg-assistant__btn--secondary"
                onClick={stopAssistant}
              >
                Stop Assistant
              </button>
            )}
          </div>
        </div>
      </div>

      {assistantError && (
        <div className="bg-assistant__error" role="alert">
          {assistantError}
        </div>
      )}

      {/* Chat area: shows conversation between user and assistant */}
      <div className="bg-assistant__chat" aria-live="polite">
        {messages.length === 0 ? (
          <p className="bg-assistant__placeholder">{assistantMessages.placeholder}</p>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`bg-assistant__message bg-assistant__message--${message.role}`}
            >
              {message.role === 'assistant' && (
                <img src="/images/humli.png" alt="" className="bg-assistant__message-avatar" />
              )}
              <p>{message.text}</p>
            </div>
          ))
        )}

        {isListening && (
          <div className="bg-assistant__listening">
            <span className="bg-assistant__pulse" />
            <p>{transcript || assistantMessages.speakNow}</p>
          </div>
        )}
      </div>

      {/* Progress bar showing which step the user is on */}
      {active && (
        <div className="bg-assistant__progress">
          {PROGRESS_STEPS.map((item, index) => (
            <span
              key={item}
              className={`bg-assistant__progress-step ${
                step === item ? 'is-active' : ''
              } ${index < currentStepIndex || step === 'done' ? 'is-complete' : ''}`}
            >
              {getStepLabel(item)}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}

export default BloodGlucoseAssistant;
