import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('alUser') || 'null');
  if (user && user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 403) {
      if (error.response.data.message?.includes('inactive')) {
        localStorage.removeItem('alUser');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
