// List of languages the HumLi voice assistant can speak and listen in.
// Each entry has a browser language code (used by speech APIs) and a display label.
export const ASSISTANT_LANGUAGES = [
  { code: 'en-US', label: 'English', shortLabel: 'EN' },
  { code: 'hi-IN', label: 'Hindi', shortLabel: 'HI' },
  { code: 'mr-IN', label: 'Marathi', shortLabel: 'MR' },
];

// The language used when the user has not chosen one yet.
export const DEFAULT_ASSISTANT_LANGUAGE = 'en-US';

// Looks up a language object by its code. Falls back to English if not found.
export const getLanguageConfig = (code) =>
  ASSISTANT_LANGUAGES.find((lang) => lang.code === code) || ASSISTANT_LANGUAGES[0];
