import axios from 'axios';
import { authService } from './authService';

// Try to get API URL from environment, with multiple fallbacks
const envApiUrl = import.meta.env?.VITE_API_URL;
const API_BASE_URL = envApiUrl || 'http://localhost:3001/api';

// Debug log to console
console.log('[API] Environment loaded:', {
  VITE_API_URL: envApiUrl,
  FINAL_URL: API_BASE_URL,
  HAS_IMPORT_META: !!import.meta.env
});

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests - checks both localStorage and sessionStorage
api.interceptors.request.use((config) => {
  // Use authService to get token from either storage location
  const token = authService.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors - properly clear both storage locations
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Use authService to clear both localStorage and sessionStorage
      authService.clearAuth();
      // Only force redirect if we are not already on the login page
      // Components can also handle the error state themselves since we return the rejection
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
