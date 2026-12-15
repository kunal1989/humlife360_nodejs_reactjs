import { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { fetchActivities } from '../api/activity';
import { DEFAULT_ACTIVITIES } from '../constants/defaultActivities';
import { useAuth } from '../context/AuthContext';
import SearchableSelect from './SearchableSelect';
import '../styles/BloodGlucose.css';

const getDefaultForm = () => {
  const now = new Date();
  return {
    activityId: '',
    date: now.toISOString().slice(0, 10),
    time: now.toTimeString().slice(0, 5),
    durationsMins: '',
    calorieValue: '',
    notes: '',
  };
};

function ActivityForm() {
  const { token } = useAuth();
  const [form, setForm] = useState(getDefaultForm);
  const [activities, setActivities] = useState([]);
  const [loadingActivities, setLoadingActivities] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const formRef = useRef(form);
  const [message,setMessage] = useState('');

  useEffect(() => {
    const loadActivities = async () => {
      try {
        const response = await fetchActivities(token);
        const loaded = response.data.activities || [];
        setActivities(loaded.length > 0 ? loaded : DEFAULT_ACTIVITIES);
        if (loaded.length === 0) {
          setError('Using default activities. Run: node scripts/setup-activity.js');
        }
      } catch (loadError) {
        setActivities(DEFAULT_ACTIVITIES);
        setError(
          loadError.message === 'Route not found'
            ? 'Activity API is unavailable. Restart the API server (npm run dev), then refresh.'
            : loadError.message || 'Unable to load activities. Using defaults.'
        );
      } finally {
        setLoadingActivities(false);
      }
    };

    if (token) {
      loadActivities();
    } else {
      setLoadingActivities(false);
    }
  }, [token]);

  useEffect(()=>{
    formRef.current = form;
  },[form])

  const submitForm = useCallback(async () =>{
    const currentForm = formRef.current;   
    setSubmitting(true);
    setMessage('');
    setError(''); 

    const payload = {
        activityId: Number(currentForm.activityId),  
        duration_mins: currentForm.durationsMins,      
        date: currentForm.date,
        time: currentForm.time 
    };

       try{
              await addActivityEntry(token,payload);
              setMessage('Activity has been saved successfully');
       } catch (submitError) {
          setError(submitError.message || 'Unable to save activity entry');
       } finally {
          setSubmitting(false);
       }
  }, [token]);

  const activityOptions = useMemo(
    () =>
      activities.map((activity) => ({
        value: activity.activity_id,
        label: activity.activity_name,
      })),
    [activities]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleActivityChange = (activityId) => {
    console.log('activityId',activityId);
    setForm((prev) => ({ ...prev, activityId: String(activityId) }));
    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.activityId) {
      setError('Please select an activity.');
      return;
    }
    setError('');
  };

  const selectedActivityName = activityOptions.find(
    (option) => String(option.value) === String(form.activityId)
  )?.label;

  return (
    <section className="bg-form-card">
      <div className="bg-form-card__header">
        <div>
          <p className="bg-form-card__kicker">Today</p>
          <h2>Activity</h2>
          <p className="bg-form-card__subtitle">
            Search and select an activity such as Running, Walking, or Cycling.
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-alert bg-alert--error" role="alert">
          {error}
        </div>
      )}

      <form className="bg-form" onSubmit={handleSubmit}>
        

        <div className="bg-field-grid">
          <label className="bg-field">
            <span>Date</span>
            <input type="date" name="date" value={form.date} onChange={handleChange} required />
          </label>

          <label className="bg-field">
            <span>Time</span>
            <input type="time" name="time" value={form.time} onChange={handleChange} required />
          </label>
        </div>

        <div className="bg-field-grid">
          <label className="bg-field">
            <span>Duration (minutes)</span>
            <input
              type="number"
              name="durationsMins"
              value={form.durationsMins}
              onChange={handleChange}
              min="1"
              max="600"
              placeholder="e.g. 30"
            />
          </label>

          <SearchableSelect
          id="activityId"
          label="Activity"
          options={activityOptions}
          value={form.activityId}
          onChange={handleActivityChange}
          disabled={loadingActivities}
          loading={loadingActivities}
          placeholder="Search activity (e.g. Running, Walking)"
          required
        />

        {selectedActivityName && (
          <div className="bg-alert bg-alert--info" role="status">
            Selected: {selectedActivityName}
          </div>
        )}

          <label className="bg-field">
            <span>Calories (optional)</span>
            <input
              type="number"
              name="calorieValue"
              value={form.calorieValue}
              onChange={handleChange}
              min="0"
              placeholder="e.g. 250"
            />
          </label>
        </div>

        <label className="bg-field">
          <span>Notes (optional)</span>
          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            rows="3"
            placeholder="Add any notes about this activity"
          />
        </label>

        <div className="bg-form-actions">
          <button type="submit" className="bg-submit-btn" disabled={loadingActivities}>
            Save Activity
          </button>
        </div>
      </form>
    </section>
  );
}

export default ActivityForm;
