import { useCallback, useEffect, useRef, useState } from 'react';
import {
  addBloodGlucoseEntry,
  fetchBloodGlucoseEntriesByDate,
  fetchBloodGlucoseEvents,
  updateBloodGlucoseEntry,
} from '../api/bloodGlucose';
import BloodGlucoseAssistant from './BloodGlucoseAssistant';
import { DEFAULT_BLOOD_GLUCOSE_EVENTS } from '../constants/bloodGlucoseEvents';
import { useAuth } from '../context/AuthContext';
import '../styles/BloodGlucose.css';



const getDefaultForm = () => {  
  const now = new Date();
  const current_time = now.toTimeString().slice(0, 5);
  return {
    bloodGlucoseEventId: '',
    bloodGlucoseValue: '',
    date: now.toISOString().slice(0, 10),
    time: current_time,
    notes: '',
  };
};

function BloodGlucoseForm() {
  console.log('BloodGlucoseForm component rendered.');
  const { token } = useAuth();
  const [form, setForm] = useState(getDefaultForm);
  const [events, setEvents] = useState([]);
  const [entriesForDate, setEntriesForDate] = useState([]);
  const [entryId, setEntryId] = useState(null);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingEntry, setLoadingEntry] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const formRef = useRef(form);
  const entryIdRef = useRef(entryId);
  const submitRef = useRef(async () => {});
  const [timer, setTimer] = useState(10 * 60);
  const [notApplicable, setNotApplicable] = useState(false);

  useEffect(()=>{
      const timer = setInterval(()=>{
          setTimer(prev => {
            if(prev <= 1){
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
      },1000);

      return () => {
        clearInterval(timer);
      };
  }, []);

  const addTenMinutes = (time) => {
    const [minutes, seconds] = time.split(':').map(Number);
  
    const totalSeconds = minutes * 60 + seconds + 10 * 60;
  
    const newMinutes = Math.floor(totalSeconds / 60);
    const newSeconds = totalSeconds % 60;
  
    return `${String(newMinutes).padStart(2, '0')}:${String(newSeconds).padStart(2, '0')}`;
  };

  useEffect(() => {
    formRef.current = form;
  }, [form]);

  useEffect(() => {
    entryIdRef.current = entryId;
  }, [entryId]);

  useEffect(() => {
    const loadEvents = async () => {
      try {
        const response = await fetchBloodGlucoseEvents(token);
        const loadedEvents = response.data.events || [];
        setEvents(loadedEvents.length > 0 ? loadedEvents : DEFAULT_BLOOD_GLUCOSE_EVENTS);
        if (loadedEvents.length === 0) {
          setError('Using default event types. Run: node scripts/setup-blood-glucose.js');
        }
      } catch (loadError) {
        setEvents(DEFAULT_BLOOD_GLUCOSE_EVENTS);
        setError(
          loadError.message === 'Route not found'
            ? 'Blood glucose API is unavailable. Restart the API server (npm run dev), then refresh.'
            : loadError.message || 'Unable to load blood glucose events. Using defaults.'
        );
      } finally {
        setLoadingEvents(false);
      }
    };

    if (token) {
      loadEvents();
    } else {
      setLoadingEvents(false);
    }
  }, [token]);

  const applyEntryToForm = useCallback((entry) => {
    if (!entry) {
      setEntryId(null);
      setForm((prev) => ({
        ...prev,
        bloodGlucoseValue: '',
        time: new Date().toTimeString().slice(0, 5),
        notes: '',
      }));
      return;
    }

    setEntryId(entry.id);
    setForm((prev) => ({
      ...prev,
      bloodGlucoseEventId: String(entry.bloodGlucoseEventId),
      bloodGlucoseValue: String(entry.bloodGlucoseValue),
      date: entry.date || prev.date,
      time: entry.time || prev.time,
    }));
  }, []);

  useEffect(() => {
    console.log('BloodGlucoseForm useEffect hook called');
    if (!token || !form.date) {
      return undefined;
    }

    let cancelled = false;

    const loadEntriesForDate = async () => {      
      setLoadingEntry(true);
      setMessage('');
      try {
        const response = await fetchBloodGlucoseEntriesByDate(token, form.date);
        console.log("form.date",form.date);
        console.log("response.data.entries",response.data.entries);            
        if(response.data.entries.length > 0){  
          setForm((prev)=>({...prev,
            "bloodGlucoseEventId": response.data.entries[0].bloodGlucoseEventId,
            "bloodGlucoseValue" : response.data.entries[0].bloodGlucoseValue,
            "time" : response.data.entries[0].time
            /*"date" : form.date*/
          }));
          
          if(addTenMinutes(response.data.entries[0].time) <= current_time){
               setNotApplicable(true);
               console.log("submitting istrun");
          }
        } else {
          setForm((prev) => ({
            ...prev,
            bloodGlucoseEventId: '',
            bloodGlucoseValue: '',
            time: new Date().toTimeString().slice(0, 5),
            notes: '',
          }));
        }
        if (!cancelled) {      
          setEntriesForDate(response.data.entries || []);         
        }
      } catch (loadError) {
        if (!cancelled) {
          setEntriesForDate([]);
          setError(loadError.message || 'Unable to load entries for selected date.');
        }
      } finally {
        if (!cancelled) {
          setLoadingEntry(false);
        }
      }
    };

    loadEntriesForDate();

    return () => {
      console.log("BloodGlucoseForm useEffect Cleanup");
      cancelled = true;
    };
  }, [token, form.date]);

  useEffect(() => {
    if (!form.bloodGlucoseEventId) {
      setEntryId(null);
      return;
    }

    const matched = entriesForDate.find(
      (entry) => String(entry.bloodGlucoseEventId) === String(form.bloodGlucoseEventId)
   );
    applyEntryToForm(matched || null);
  }, [form.bloodGlucoseEventId, entriesForDate, applyEntryToForm]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setMessage('');
    setError('');    
  };

  const handleFormUpdate = useCallback((updates) => {
    setForm((prev) => ({ ...prev, ...updates }));
    setMessage('');
    setError('');
  }, []);

  const submitForm = useCallback(async () => {
    const currentForm = formRef.current;
    const currentEntryId = entryIdRef.current;
    setSubmitting(true);
    setMessage('');
    setError('');

    const payload = {
      bloodGlucoseEventId: Number(currentForm.bloodGlucoseEventId),
      bloodGlucoseValue: Number(currentForm.bloodGlucoseValue),
      date: currentForm.date,
      time: currentForm.time,
      notes: currentForm.notes,
    };

    try {
      if (currentEntryId) {
        await updateBloodGlucoseEntry(token, currentEntryId, payload);
        setMessage('Blood glucose entry updated successfully.');
      } else {
        await addBloodGlucoseEntry(token, payload);
        setMessage('Blood glucose entry saved successfully.');
      }

      const response = await fetchBloodGlucoseEntriesByDate(token, currentForm.date);
      const entries = response.data.entries || [];
      setEntriesForDate(entries);

      const matched = entries.find(
        (entry) => String(entry.bloodGlucoseEventId) === String(currentForm.bloodGlucoseEventId)
      );
      if (matched) {
        applyEntryToForm(matched);
      } else {
        setForm(getDefaultForm());
        setEntryId(null);
      }
    } catch (submitError) {
      setError(submitError.message || 'Unable to save blood glucose entry.');
    } finally {
      setSubmitting(false);
    }
  }, [applyEntryToForm, token]);

  useEffect(() => {
    submitRef.current = submitForm;
  }, [submitForm]);

  const handleAssistantSave = useCallback(() => {
    submitRef.current();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    await submitForm();
  };

  const isEditing = Boolean(entryId);

  return (
    <section className="bg-form-card">
      <div className="bg-form-card__header">
        <div>
          <p className="bg-form-card__kicker">Today</p>
          <h2>Blood Glucose</h2>
          <p className="bg-form-card__subtitle">
            Select a date to load an existing record for editing, or enter a new reading.
          </p>
        </div>
      </div>

      <BloodGlucoseAssistant
        events={events}
        form={form}
        onFormUpdate={handleFormUpdate}
        onSaveRequest={handleAssistantSave}
        disabled={submitting || loadingEntry}
        loadingEvents={loadingEvents}
      />

      {loadingEntry && (
        <div className="bg-alert bg-alert--info" role="status">
          Loading records for {form.date}...
        </div>
      )}

      {isEditing && !loadingEntry && (
        <div className="bg-alert bg-alert--info" role="status">
          Existing record found for this date and event type. Update the values and save.
        </div>
      )}

      {error && (
        <div className="bg-alert bg-alert--error" role="alert">
          {error}
        </div>
      )}

      {message && (
        <div className="bg-alert bg-alert--success" role="status">
          {message}
        </div>
      )}

      <form className="bg-form" onSubmit={handleSubmit}>
        <div className="bg-field-grid">
          <label className="bg-field">
            <span>Date</span>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              required
              disabled={loadingEntry}
            />
          </label>

          <label className="bg-field">
            <span>Time</span>
            <input type="time" name="time" value={form.time} onChange={handleChange} required />
          </label>
        </div>

        <label className="bg-field">
          <span>Event type</span>
          <select
            name="bloodGlucoseEventId"
            value={form.bloodGlucoseEventId}
            onChange={handleChange}
            required
            disabled={loadingEvents || loadingEntry}
          >
            <option value="" disabled>
              {loadingEvents ? 'Loading events...' : 'Select event type'}
            </option>
            {events.map((event) => (
              <option key={event.blood_glucose_event_id} value={event.blood_glucose_event_id}>
                {event.blood_glucose_event}
              </option>
            ))}
          </select>
        </label>

        <label className="bg-field">
          <span>Blood glucose (mg/dL)</span>
          <input
            type="number"
            name="bloodGlucoseValue"
            value={form.bloodGlucoseValue}
            onChange={handleChange}
            min="1"
            max="1000"
            step="1"
            placeholder="e.g. 120"
            required
          />
        </label>

        <label className="bg-field">
          <span>Notes (optional)</span>
          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            rows="3"
            placeholder="Add any notes about this reading"
          />
        </label>

        <div className="bg-form-actions">          
          <button
            type="submit"
            className="bg-submit-btn"
            disabled={submitting || loadingEvents || loadingEntry || notApplicable}
          >
            {notApplicable
              ? 'Save Blood Glucose'
              : submitting
                  ? isEditing
                    ? 'Updating...'
                    : 'Saving...'
                  : isEditing
                    ? 'Update Blood Glucose'
                    : 'Save Blood Glucose'      
            }
          </button>
        </div>
      </form>
    </section>
  );
}

export default BloodGlucoseForm;
