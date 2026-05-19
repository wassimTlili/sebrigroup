import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    const url = err.config?.url || '';
    const message = err.response?.data?.message;

    const isAuthFailure =
      status === 401 &&
      (message === 'Token invalide' ||
        message === 'Token manquant' ||
        message === 'Utilisateur introuvable' ||
        url.includes('/auth/me'));

    if (isAuthFailure && !window.location.pathname.startsWith('/login')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
