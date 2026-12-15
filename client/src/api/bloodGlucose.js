import { apiRequest } from './client';

export function fetchBloodGlucoseEvents(token) {
  return apiRequest('/api/blood-glucose/events', {
    method: 'GET',
    token,
  });
}

export function fetchBloodGlucoseEntriesByDate(token, date) {
  return apiRequest(`/api/blood-glucose/entries?date=${encodeURIComponent(date)}`, {
    method: 'GET',
    token,
  });
}

export function fetchBloodGlucoseTrends(token, from, to) {
  const params = new URLSearchParams({ from, to });
  return apiRequest(`/api/blood-glucose/trends?${params.toString()}`, {
    method: 'GET',
    token,
  });
}

export function fetchFastingAverage(token, days) {
  return apiRequest(`/api/blood-glucose/stats/average?days=${days}`, {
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

export function updateBloodGlucoseEntry(token, entryId, payload) {
  return apiRequest(`/api/blood-glucose/${entryId}`, {
    method: 'PUT',
    token,
    body: payload,
  });
}
