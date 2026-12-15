// All spoken and displayed text for the voice assistant, grouped by language.
// Functions like intro() and valuePrompt() build messages with dynamic values.
const MESSAGES = {
  'en-US': {
    intro: (name) =>
      `Hello, I am ${name}, your health assistant. I will help you fill your blood glucose form step by step.`,
    eventPrompt: (labels) =>
      `What type of reading is this? For example, ${labels}.`,
    eventRetry:
      'I could not match that event type. Please say fasting, post meal, or random blood glucose.',
    valuePrompt: (eventName) =>
      `Got it, ${eventName}. What is your blood glucose value in milligrams per deciliter?`,
    valueRetry: 'Please say the glucose number, for example 120.',
    valueRecorded: (value) =>
      `Recorded ${value}. What date was this reading taken? You can say today or yesterday.`,
    dateRetry: 'Please say today, yesterday, or a date.',
    dateSet: (date) => `Date set to ${date}. What time was the reading taken?`,
    timeRetry: 'Please say the time, for example 8 AM or 14:30.',
    notesPrompt: 'Would you like to add any notes? Say your note, or say skip.',
    noNotes: 'No notes added.',
    noteAdded: 'Note added.',
    confirmSummary: (value, date, time) =>
      `All set. Your reading is ${value} on ${date} at ${time}. Should I save it? Say yes to save.`,
    confirmRetry: 'Please say yes to save, or no to continue editing.',
    saving: 'Saving your blood glucose entry now.',
    cancelled: 'Okay, you can review the form and save manually when ready.',
    notHeard: 'I did not catch that. Please try again.',
    errorGeneric: 'Something went wrong. Please restart the assistant.',
    micRequired: 'Microphone access is required for the AI assistant.',
    hearRetry: 'I could not hear you clearly. I am listening again.',
    placeholder:
      'The assistant will ask for event type, glucose value, date, time, notes, and confirmation.',
    startHint: 'Start the assistant to fill the form with your voice.',
    speaking: (name) => `${name} is speaking...`,
    listening: 'Listening to you...',
    speakNow: 'Speak now...',
  },
  'hi-IN': {
    intro: (name) =>
      `नमस्ते, मैं ${name} हूँ, आपका स्वास्थ्य सहायक। मैं आपको ब्लड ग्लूकोज़ फॉर्म भरने में मदद करूँगी।`,
    eventPrompt: (labels) =>
      `यह किस प्रकार की रीडिंग है? उदाहरण के लिए, ${labels}।`,
    eventRetry:
      'मुझे इवेंट प्रकार समझ नहीं आया। कृपया फास्टिंग, खाने के बाद, या रैंडम ब्लड ग्लूकोज़ बोलें।',
    valuePrompt: (eventName) =>
      `ठीक है, ${eventName}। आपका ब्लड ग्लूकोज़ मान कितना है?`,
    valueRetry: 'कृपया ग्लूकोज़ संख्या बोलें, जैसे 120।',
    valueRecorded: (value) =>
      `${value} दर्ज किया। यह रीडिंग किस तारीख की है? आप आज या कल कह सकते हैं।`,
    dateRetry: 'कृपया आज, कल, या तारीख बोलें।',
    dateSet: (date) => `तारीख ${date} सेट की। रीडिंग का समय क्या था?`,
    timeRetry: 'कृपया समय बोलें, जैसे 8 बजे सुबह या 14:30।',
    notesPrompt: 'क्या आप कोई नोट जोड़ना चाहते हैं? नोट बोलें, या छोड़ें कहें।',
    noNotes: 'कोई नोट नहीं जोड़ा गया।',
    noteAdded: 'नोट जोड़ दिया गया।',
    confirmSummary: (value, date, time) =>
      `सब तैयार है। आपकी रीडिंग ${value} है, ${date} को ${time} बजे। क्या मैं इसे सेव करूँ? हाँ कहें।`,
    confirmRetry: 'कृपया सेव करने के लिए हाँ, या बदलाव के लिए नहीं कहें।',
    saving: 'आपकी ब्लड ग्लूकोज़ एंट्री सेव हो रही है।',
    cancelled: 'ठीक है, आप फॉर्म देखकर मैन्युअली सेव कर सकते हैं।',
    notHeard: 'मुझे सुनाई नहीं दिया। कृपया फिर से बोलें।',
    errorGeneric: 'कुछ गलत हो गया। कृपया असिस्टेंट फिर से शुरू करें।',
    micRequired: 'AI असिस्टेंट के लिए माइक्रोफ़ोन की अनुमति आवश्यक है।',
    hearRetry: 'मुझे साफ़ सुनाई नहीं दिया। मैं फिर से सुन रही हूँ।',
    placeholder:
      'असिस्टेंट इवेंट प्रकार, ग्लूकोज़ मान, तारीख, समय, नोट और पुष्टि पूछेगी।',
    startHint: 'फॉर्म भरने के लिए असिस्टेंट शुरू करें।',
    speaking: (name) => `${name} बोल रही है...`,
    listening: 'आपकी बात सुन रही हूँ...',
    speakNow: 'अब बोलें...',
  },
  'mr-IN': {
    intro: (name) =>
      `नमस्कार, मी ${name} आहे, तुमची आरोग्य सहाय्यक. मी तुम्हाला ब्लड ग्लुकोज फॉर्म भरण्यात मदत करेन.`,
    eventPrompt: (labels) =>
      `ही कोणत्या प्रकारची रीडिंग आहे? उदाहरणार्थ, ${labels}.`,
    eventRetry:
      'इव्हेंट प्रकार समजला नाही. कृपया fasting, jevnanantar, किंवा random blood glucose बोला.',
    valuePrompt: (eventName) =>
      `ठीक आहे, ${eventName}. तुमचे ब्लड ग्लुकोज मूल्य किती आहे?`,
    valueRetry: 'कृपया ग्लुकोज संख्या बोला, उदा. 120.',
    valueRecorded: (value) =>
      `${value} नोंदवले. ही रीडिंग कोणत्या तारखेची आहे? तुम्ही आज किंवा काल म्हणू शकता.`,
    dateRetry: 'कृपया आज, काल, किंवा तारीख बोला.',
    dateSet: (date) => `तारीख ${date} सेट केली. रीडिंगची वेळ काय होती?`,
    timeRetry: 'कृपया वेळ बोला, उदा. सकाळी 8 वाजता किंवा 14:30.',
    notesPrompt: 'तुम्हाला नोट जोडायची आहे का? नोट बोला, किंवा skip म्हणा.',
    noNotes: 'कोणतीही नोट जोडली नाही.',
    noteAdded: 'नोट जोडली.',
    confirmSummary: (value, date, time) =>
      `सर्व तयार आहे. तुमची रीडिंग ${value} आहे, ${date} रोजी ${time} वाजता. मी सेव करू का? हो म्हणा.`,
    confirmRetry: 'सेव करण्यासाठी हो, किंवा बदलासाठी नाही म्हणा.',
    saving: 'तुमची ब्लड ग्लुकोज एंट्री सेव होत आहे.',
    cancelled: 'ठीक आहे, तुम्ही फॉर्म पाहून स्वतः सेव करू शकता.',
    notHeard: 'मला ऐकू आले नाही. कृपया पुन्हा बोला.',
    errorGeneric: 'काहीतरी चुकले. कृपया assistant पुन्हा सुरू करा.',
    micRequired: 'AI assistant साठी microphone permission आवश्यक आहे.',
    hearRetry: 'मला स्पष्ट ऐकू आले नाही. मी पुन्हा ऐकत आहे.',
    placeholder:
      'Assistant event type, glucose value, date, time, notes आणि confirmation विचारेल.',
    startHint: 'फॉर्म भरण्यासाठी assistant सुरू करा.',
    speaking: (name) => `${name} बोलत आहे...`,
    listening: 'तुमचे ऐकत आहे...',
    speakNow: 'आता बोला...',
  },
};

// Returns the message set for a language code. Falls back to English if unknown.
export const getAssistantMessages = (languageCode) =>
  MESSAGES[languageCode] || MESSAGES['en-US'];
