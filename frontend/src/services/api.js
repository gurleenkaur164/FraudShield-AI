import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

export const predictTransaction = (data) => api.post('/predict', data);
export const getHistory = (params) => api.get('/history', { params });
export const getAnalytics = () => api.get('/analytics');
export const deleteHistory = () => api.delete('/history');
export const trainModel = () => api.post('/train');

export default api;
