import axios from 'axios';
import { API_BASE_URL, STORAGE_KEYS } from '../utils/constants';
import { storage } from '../utils/storage';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: automatically attach JWT Bearer token from LocalStorage
axiosInstance.interceptors.request.use(
  (config) => {
    const token = storage.get(STORAGE_KEYS.TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: normalize backend API errors and handle expired sessions
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const responseData = error.response?.data;

    if (status === 401) {
      const requestUrl = error.config?.url || '';
      const isAuthAttempt =
        requestUrl.includes('/auth/login') ||
        requestUrl.includes('/auth/register');

      if (!isAuthAttempt) {
        storage.remove(STORAGE_KEYS.TOKEN);
        storage.remove(STORAGE_KEYS.USER);
      }
    }

    const validationMessage = Array.isArray(responseData?.errors)
      ? responseData.errors.map((item) => item.msg).join(', ')
      : null;

    const message =
      responseData?.message ||
      validationMessage ||
      error.message ||
      'An unexpected network error occurred.';

    const normalizedError = new Error(message);
    normalizedError.status = status;
    normalizedError.data = responseData;
    return Promise.reject(normalizedError);
  }
);

export default axiosInstance;
