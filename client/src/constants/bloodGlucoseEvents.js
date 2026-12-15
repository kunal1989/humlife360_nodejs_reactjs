// Default event types shown in the form when the API/database is unavailable.
// These match the standard blood glucose reading categories in HumLife360.
export const DEFAULT_BLOOD_GLUCOSE_EVENTS = [
  { blood_glucose_event_id: 1, blood_glucose_event: 'Fasting Blood Glucose' },
  { blood_glucose_event_id: 2, blood_glucose_event: 'Post Prandial Blood Glucose' },
  { blood_glucose_event_id: 3, blood_glucose_event: 'Random Blood Glucose' },
  { blood_glucose_event_id: 4, blood_glucose_event: 'HbA1c' },
];
