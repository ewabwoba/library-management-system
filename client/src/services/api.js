import axios from 'axios';
import { clearSession, getToken } from '../utils/auth.js';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000')
  .replace(/\/+$/, '');

// Axios instance for endpoints that need a logged-in user
export const api = axios.create({
  baseURL: API_URL,
  headers: { Accept: 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Expired or invalid token: clear the session and send the user to sign in
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && getToken()) {
      clearSession();
      window.location.assign('/login');
    }
    return Promise.reject(error);
  },
);
