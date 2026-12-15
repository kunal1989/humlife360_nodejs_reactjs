import { apiRequest } from './client';

export function fetchActivities(token) {
  return apiRequest('/api/activity/activities', {
    method: 'GET',
    token,
  });
}

export function fetchActivityEntriesByDate(token, date) {
  return apiRequest(`/api/activity/entries?date=${encodeURIComponent(date)}`, {
    method: 'GET',
    token,
  });
}


export function addBloodGlucoseEntry(token, payload) {
  return apiRequest('/api/blood-glucose', {
    method: 'POST',
    token,
    body: payload,
  });
}

export function addActivityEntry(token, payload) {
   return apiRequest('/api/activity', {
    method: 'POST',
    token,
    body: payload,
   });
}
