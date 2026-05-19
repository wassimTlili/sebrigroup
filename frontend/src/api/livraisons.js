import api from './axios';

export const getLivraisons = (params) => api.get('/livraisons', { params });
export const getLivraison = (id) => api.get(`/livraisons/${id}`);
export const createLivraison = (data) => api.post('/livraisons', data);
export const updateLivraison = (id, data) => api.put(`/livraisons/${id}`, data);
export const deleteLivraison = (id) => api.delete(`/livraisons/${id}`);
