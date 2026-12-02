import axios from 'axios';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000')
  .replace(/\/+$/, '');

const authApi = axios.create({
  baseURL: API_URL,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
});

export async function loginUser(credentials) {
  const { data } = await authApi.post('/auth/login', credentials);
  return data;
}

export async function registerUser(details) {
  const { data } = await authApi.post('/auth/register', details);
  return data;
}

export function authErrorMessage(error) {
  const message = error.response?.data?.message;
  if (Array.isArray(message)) return message.join(' ');
  if (message) return message;
  if (error.code === 'ERR_NETWORK') {
    return 'Unable to reach the API. Check that the backend is running.';
  }
  return error.message || 'Authentication failed. Please try again.';
}
