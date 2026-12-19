import axios from 'axios';
import { getSimulation, simulationApplies } from '../lib/simulation';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (simulationApplies()) {
    const { delay, fail } = getSimulation();
    if (delay || fail) config.params = { ...config.params, ...(delay && { delay }), ...(fail && { fail }) };
  }
  return config;
});

function endSession() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
  window.location.href = '/login';
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    // A 401 from login or logout is not about the stored session
    if (error.response?.status === 401 && !originalRequest.url?.startsWith('/auth/')) {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken && !originalRequest._retry) {
        originalRequest._retry = true;
        try {
          const res = await axios.post(`${import.meta.env.VITE_API_URL}/auth/refresh`, { refreshToken });
          const newToken = res.data.data.accessToken;
          localStorage.setItem('accessToken', newToken);
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return apiClient(originalRequest);
        } catch {
          endSession();
        }
      } else if (originalRequest.headers.Authorization && originalRequest.url !== '/profile/password') {
        // The token cannot be renewed, e.g. the account was removed by a data reset.
        // The password form is left out: it also answers 401 for a wrong current password.
        endSession();
      }
    }
    return Promise.reject(error);
  }
);
