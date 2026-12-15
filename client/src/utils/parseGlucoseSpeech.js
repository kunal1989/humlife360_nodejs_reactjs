const EVENT_KEYWORDS = {
  fasting: ['fasting', 'fasting blood glucose', 'before breakfast'],
  postmeal: ['post meal', 'post-meal', 'after meal', 'after lunch', 'after dinner'],
  random: ['random', 'random blood glucose'],
  hba1c: ['hba1c', 'hb a1c', 'a1c'],
  bedtime: ['bedtime', 'before sleep', 'night'],
};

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
};

const wordsToNumber = (words) => {
  let total = 0;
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
    } else if (value >= 20) {
      current += value;
    } else {
      current += value;
    }
  });

  total += current;
  return total || null;
};

export const parseGlucoseSpeech = (transcript, events = []) => {
  const text = transcript.toLowerCase().trim();
  const result = {};

  const numericMatch = text.match(/\b(\d{2,3})\b/);
  if (numericMatch) {
    result.bloodGlucoseValue = numericMatch[1];
  } else {
    const words = text.replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
    const glucoseIndex = words.findIndex((word) => word === 'glucose' || word === 'sugar' || word === 'mg');
    const numberWords = glucoseIndex > 0 ? words.slice(Math.max(0, glucoseIndex - 4), glucoseIndex) : words;
    const parsed = wordsToNumber(numberWords);
    if (parsed) {
      result.bloodGlucoseValue = String(parsed);
    }
  }

  Object.entries(EVENT_KEYWORDS).forEach(([key, phrases]) => {
    if (phrases.some((phrase) => text.includes(phrase))) {
      result.eventKeyword = key;
    }
  });

  if (result.eventKeyword && events.length > 0) {
    const event = events.find((item) => {
      const label = item.blood_glucose_event.toLowerCase();
      if (result.eventKeyword === 'fasting') {
        return label.includes('fasting');
      }
      if (result.eventKeyword === 'postmeal') {
        return label.includes('post') || label.includes('after');
      }
      if (result.eventKeyword === 'random') {
        return label.includes('random');
      }
      if (result.eventKeyword === 'hba1c') {
        return label.includes('hba1c');
      }
      if (result.eventKeyword === 'bedtime') {
        return label.includes('bed');
      }
      return false;
    });

    if (event) {
      result.bloodGlucoseEventId = String(event.blood_glucose_event_id);
    }
  }

  const timeMatch = text.match(/\b([01]?\d|2[0-3]):?([0-5]\d)\s*(am|pm)?\b/i);
  if (timeMatch) {
    let hours = Number(timeMatch[1]);
    const minutes = timeMatch[2].padStart(2, '0');
    const meridiem = timeMatch[3]?.toLowerCase();

    if (meridiem === 'pm' && hours < 12) {
      hours += 12;
    }
    if (meridiem === 'am' && hours === 12) {
      hours = 0;
    }

    result.time = `${String(hours).padStart(2, '0')}:${minutes}`;
  }

  return result;
};
