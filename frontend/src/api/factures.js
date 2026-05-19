import api from './axios';

export const getFactures = (params) => api.get('/factures', { params });
export const getFacture = (id) => api.get(`/factures/${id}`);
export const createFacture = (data) => api.post('/factures', data);
export const updateFacture = (id, data) => api.put(`/factures/${id}`, data);
export const deleteFacture = (id) => api.delete(`/factures/${id}`);
