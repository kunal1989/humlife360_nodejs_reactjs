// Utilities for understanding spoken answers and driving the voice assistant flow.
import { getAssistantMessages } from './assistantMessages';

// Maps spoken keywords (English, Hindi, Marathi) to event categories.
const EVENT_KEYWORDS = {
  fasting: [
    'fasting',
    'before breakfast',
    'morning',
    'उपास',
    'उपवास',
    'रोजा',
    'सकाळी',
    'सुबह',
    'fasting blood',
  ],
  postmeal: [
    'post meal',
    'post-meal',
    'post',
    'after meal',
    'after lunch',
    'after dinner',
    'after breakfast',
    'जevणानंतर',
    'jevnanantar',
    'jevn',
    'खाने के बाद',
    'khane ke baad',
    'post prandial',
    'postprandial',
  ],
  random: ['random', 'रॅन्डम', 'random blood', 'बेतरतीब'],
  hba1c: ['hba1c', 'hb a1c', 'a1c', 'एचबीए१सी'],
  bedtime: ['bedtime', 'before sleep', 'night', 'रात्र', 'रात'],
};

// Maps spoken number words (English and Hindi) to numeric values.
const WORD_NUMBERS = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
  hundred: 100,
  ek: 1,
  do: 2,
  teen: 3,
  char: 4,
  paanch: 5,
  panch: 5,
  chhe: 6,
  che: 6,
  saat: 7,
  sat: 7,
  aath: 8,
  ath: 8,
  nau: 9,
  das: 10,
  ekda: 11,
  bara: 12,
  terah: 13,
  chaudah: 14,
  pandrah: 15,
  solah: 16,
  satrah: 17,
  atharah: 18,
  unnees: 19,
  bees: 20,
};

// Converts text to lowercase and trims whitespace for easier matching.
const normalize = (text) => text.toLowerCase().trim();

// Finds which blood glucose event the user meant from their spoken words.
const findEvent = (text, events) => {
  const normalized = normalize(text);

  // Allow picking by position: "1", "first", "one", etc.
  const indexMatch = normalized.match(/\b(1|2|3|4|one|two|three|four|first|second|third|fourth|ek|do|teen|char)\b/);
  if (indexMatch) {
    const indexMap = {
      1: 0,
      one: 0,
      first: 0,
      ek: 0,
      2: 1,
      two: 1,
      second: 1,
      do: 1,
      3: 2,
      three: 2,
      third: 2,
      teen: 2,
      4: 3,
      four: 3,
      fourth: 3,
      char: 3,
    };
    const index = indexMap[indexMatch[1]];
    if (index !== undefined && events[index]) {
      return events[index];
    }
  }

  // First try: user said the exact event name from the database.
  const directMatch = events.find((event) =>
    normalized.includes(event.blood_glucose_event.toLowerCase())
  );
  if (directMatch) {
    return directMatch;
  }

  // Also match if any significant word from the event label appears in speech.
  const wordMatch = events.find((event) => {
    const words = event.blood_glucose_event.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
    return words.some((word) => normalized.includes(word));
  });
  if (wordMatch) {
    return wordMatch;
  }

  // Second try: match against keyword groups (fasting, post meal, etc.).
  let keyword = null;
  Object.entries(EVENT_KEYWORDS).forEach(([key, phrases]) => {
    if (phrases.some((phrase) => normalized.includes(phrase))) {
      keyword = key;
    }
  });

  if (!keyword) {
    return null;
  }

  // Map the keyword category to an actual event from the events list.
  return events.find((event) => {
    const label = event.blood_glucose_event.toLowerCase();
    if (keyword === 'fasting') return label.includes('fasting');
    if (keyword === 'postmeal') return label.includes('post') || label.includes('after');
    if (keyword === 'random') return label.includes('random');
    if (keyword === 'hba1c') return label.includes('hba1c');
    if (keyword === 'bedtime') return label.includes('bed');
    return false;
  });
};

// Extracts a glucose number from spoken text (digits, Devanagari, or word numbers).
export const parseGlucoseValue = (text) => {
  const normalized = normalize(text);
  const numericMatch = normalized.match(/\b(\d{1,3})\b/);
  if (numericMatch) {
    const value = Number(numericMatch[1]);
    if (value >= 1 && value <= 1000) {
      return numericMatch[1];
    }
  }

  // Convert Devanagari digits (०१२...) to regular digits (012...).
  const devanagariDigits = normalized.replace(/[०-९]/g, (digit) =>
    String('०१२३४५६७८९'.indexOf(digit))
  );

  const devanagariMatch = devanagariDigits.match(/\b(\d{1,3})\b/);
  if (devanagariMatch) {
    const value = Number(devanagariMatch[1]);
    if (value >= 1 && value <= 1000) {
      return devanagariMatch[1];
    }
  }

  const words = normalized.replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
  const parsed = wordsToNumber(words);
  return parsed ? String(parsed) : null;
};

// Converts an array of number words like ["one", "twenty"] into a single number.
const wordsToNumber = (words) => {
  let current = 0;

  words.forEach((word) => {
    if (word === 'hundred') {
      current = current === 0 ? 100 : current * 100;
      return;
    }

    const value = WORD_NUMBERS[word];
    if (value === undefined) {
      return;
    }

    if (value === 100) {
      current = current === 0 ? 100 : current * 100;
    } else {
      current += value;
    }
  });

  return current || null;
};

// Extracts a time (HH:MM) from spoken text in multiple languages.
export const parseGlucoseTime = (text) => {
  const normalized = normalize(text);

  if (
    normalized.includes('now') ||
    normalized.includes('current time') ||
    normalized.includes('aata') ||
    normalized.includes('abhi') ||
    normalized.includes('आता') ||
    normalized.includes('अभी')
  ) {
    return new Date().toTimeString().slice(0, 5);
  }

  const timeMatch = normalized.match(/\b([01]?\d|2[0-3]):?([0-5]\d)\s*(am|pm|baje|वाज|बजे)?\b/i);
  if (!timeMatch) {
    const simpleMatch = normalized.match(/\b(\d{1,2})\s*(am|pm|baje|वाज|बजे)\b/i);
    if (simpleMatch) {
      let hours = Number(simpleMatch[1]);
      const meridiem = simpleMatch[2].toLowerCase();
      if ((meridiem === 'pm' || meridiem.includes('baje') || meridiem.includes('बज')) && hours < 12) {
        hours += 12;
      }
      if (meridiem === 'am' && hours === 12) hours = 0;
      return `${String(hours).padStart(2, '0')}:00`;
    }
    return null;
  }

  let hours = Number(timeMatch[1]);
  const minutes = timeMatch[2].padStart(2, '0');
  const meridiem = timeMatch[3]?.toLowerCase();

  if (meridiem === 'pm' && hours < 12) hours += 12;
  if (meridiem === 'am' && hours === 12) hours = 0;

  return `${String(hours).padStart(2, '0')}:${minutes}`;
};

// Extracts a date (YYYY-MM-DD) from spoken text.
export const parseGlucoseDate = (text) => {
  const normalized = normalize(text);
  const today = new Date();

  if (
    normalized.includes('today') ||
    normalized.includes('now') ||
    normalized.includes('aaj') ||
    normalized.includes('आज')
  ) {
    return today.toISOString().slice(0, 10);
  }

  if (normalized.includes('yesterday') || normalized.includes('kal') || normalized.includes('काल')) {
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    return yesterday.toISOString().slice(0, 10);
  }

  const isoMatch = normalized.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  if (isoMatch) {
    return isoMatch[1];
  }

  return null;
};

// Returns true for "yes", false for "no", or null if unclear.
export const parseConfirmAnswer = (text) => {
  const normalized = normalize(text);

  const saysNo =
    /\b(no|nope|cancel|not yet|change|edit|nahi|nahin|don't|do not|नाही|नहीं)\b/.test(
      normalized
    ) || /\bdon't save\b/.test(normalized);

  const saysYes =
    /\b(yes|yeah|yep|yup|ok|okay|sure|correct|done|save|submit|confirm|go ahead)\b/.test(
      normalized
    ) ||
    /\b(please\s+)?save(\s+it(\s+please)?)?\b/.test(normalized) ||
    /\b(haan|hoy|haa|ji|jee|ho|han|ha|हो|होय|हाँ|जी)\b/.test(normalized);

  if (saysYes && saysNo) {
    // "yes don't save" → no; "ok yes save it" → yes
    if (/\b(no|don't|do not|nahi|nahin)\b/.test(normalized) && !/\bsave\b/.test(normalized)) {
      return false;
    }
    return true;
  }
  if (saysYes) {
    return true;
  }
  if (saysNo) {
    return false;
  }
  return null;
};

// Returns true if the user wants to skip adding notes.
export const parseSkipAnswer = (text) => {
  const normalized = normalize(text);
  return /(skip|no notes|none|nothing|not needed|chhodo|chhod|vagla|vagal|छोड|वगळ|skip note)/.test(
    normalized
  );
};

// Builds the first question asking what type of reading this is.
export const buildEventPrompt = (events, languageCode = 'en-US') => {
  const messages = getAssistantMessages(languageCode);
  const labels = events.slice(0, 4).map((event) => event.blood_glucose_event).join(', ');
  return messages.eventPrompt(labels);
};

// Main brain of the assistant: processes one spoken answer for the current step.
// Returns whether it succeeded, any form updates, the next message, and the next step.
export const processAssistantStep = (step, spokenText, events, form, languageCode = 'en-US') => {
  const messages = getAssistantMessages(languageCode);
  const text = spokenText.trim();
  if (!text) {
    return { ok: false, message: messages.notHeard };
  }

  switch (step) {
    case 'event': {
      const event = findEvent(text, events);
      if (!event) {
        return { ok: false, message: messages.eventRetry };
      }
      return {
        ok: true,
        updates: { bloodGlucoseEventId: String(event.blood_glucose_event_id) },
        message: messages.valuePrompt(event.blood_glucose_event),
        nextStep: 'value',
      };
    }

    case 'value': {
      const value = parseGlucoseValue(text);
      if (!value) {
        return { ok: false, message: messages.valueRetry };
      }
      return {
        ok: true,
        updates: { bloodGlucoseValue: value },
        message: messages.valueRecorded(value),
        nextStep: 'date',
      };
    }

    case 'date': {
      const date = parseGlucoseDate(text) || form.date;
      if (!date) {
        return { ok: false, message: messages.dateRetry };
      }
      return {
        ok: true,
        updates: { date },
        message: messages.dateSet(date),
        nextStep: 'time',
      };
    }

    case 'time': {
      const time = parseGlucoseTime(text) || form.time;
      if (!time) {
        return { ok: false, message: messages.timeRetry };
      }
      return {
        ok: true,
        updates: { time },
        message: messages.notesPrompt,
        nextStep: 'notes',
      };
    }

    case 'notes': {
      if (parseSkipAnswer(text)) {
        return {
          ok: true,
          updates: { notes: '' },
          message: messages.noNotes,
          nextStep: 'confirm',
        };
      }
      return {
        ok: true,
        updates: { notes: text },
        message: messages.noteAdded,
        nextStep: 'confirm',
      };
    }

    case 'confirm': {
      const confirmed = parseConfirmAnswer(text);
      if (confirmed === null) {
        return { ok: false, message: messages.confirmRetry };
      }
      return {
        ok: true,
        confirmed,
        message: confirmed ? messages.saving : messages.cancelled,
        nextStep: confirmed ? 'done' : 'confirm',
      };
    }

    default:
      return { ok: false, message: messages.errorGeneric };
  }
};

// Human-readable label shown in the progress bar for each step.
export const getStepLabel = (step) => {
  const labels = {
    event: 'Event type',
    value: 'Glucose value',
    date: 'Date',
    time: 'Time',
    notes: 'Notes',
    confirm: 'Confirmation',
    done: 'Complete',
  };
  return labels[step] || step;
};

// Builds the final summary spoken before asking the user to confirm save.
export const buildConfirmSummary = (form, languageCode = 'en-US') => {
  const messages = getAssistantMessages(languageCode);
  return messages.confirmSummary(form.bloodGlucoseValue, form.date, form.time);
};
