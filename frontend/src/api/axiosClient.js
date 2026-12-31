import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '';

const axiosClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('smartcity_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      const path = window.location.pathname;
      const isAuthRequest = error.config?.url?.includes('/api/auth/login') || error.config?.url?.includes('/api/auth/register');
      if (!isAuthRequest && path !== '/login' && path !== '/register') {
        localStorage.removeItem('smartcity_token');
        localStorage.removeItem('smartcity_user');
        window.dispatchEvent(new Event('smartcity:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
