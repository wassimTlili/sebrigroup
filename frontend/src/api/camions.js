import api from './axios';

export const getCamions = (params) => api.get('/camions', { params });
export const getCamion = (id) => api.get(`/camions/${id}`);
export const createCamion = (data) => api.post('/camions', data);
export const updateCamion = (id, data) => api.put(`/camions/${id}`, data);
export const deleteCamion = (id) => api.delete(`/camions/${id}`);
