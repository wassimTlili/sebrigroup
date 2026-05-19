import api from './axios';

export const getKpis = () => api.get('/dashboard/kpis');
export const getRecentActivity = () => api.get('/dashboard/recent-activity');
