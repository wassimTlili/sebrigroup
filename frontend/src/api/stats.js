import api from './axios';

export const getSalesOverTime = (params) => api.get('/stats/sales-over-time', { params });
export const getSalesByClient = (params) => api.get('/stats/by-client', { params });
export const getTopClients = (params) => api.get('/stats/top-clients', { params });
export const getTruckPerformance = (params) => api.get('/stats/truck-performance', { params });
export const getPaymentBreakdown = (params) => api.get('/stats/payment-breakdown', { params });
export const getDeliveryStats = (params) => api.get('/stats/delivery-stats', { params });
