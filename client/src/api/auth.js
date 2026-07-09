import { apiRequest } from './client';

export function login(credentials) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: credentials,
  });
}

export function fetchProfile(token) {
  return apiRequest('/api/auth/me', {
    method: 'GET',
    token,
  });
}

export function logout(token) {
  return apiRequest('/api/auth/logout', {
    method: 'POST',
    token,
  });
}
