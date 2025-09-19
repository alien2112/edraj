import axios from 'axios';

// Force API base to the running PHP server unless overridden by env
const defaultBase = 'http://localhost:8080';
const API_BASE = process.env.REACT_APP_API_URL || defaultBase;

export const api = axios.create({
  baseURL: API_BASE,
});

export function setAuthToken(token?: string) {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem('auth_token', token);
  } else {
    delete api.defaults.headers.common['Authorization'];
    localStorage.removeItem('auth_token');
  }
}

const saved = localStorage.getItem('auth_token');
if (saved) setAuthToken(saved);


