import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Farmers API
export const getFarmers = () => api.get('/api/farmers');
export const addFarmer = (data) => api.post('/api/farmers', data);

// Farms API
export const getFarms = () => api.get('/api/farms');
export const addFarm = (data) => api.post('/api/farms', data);

// Crops API
export const getCrops = () => api.get('/api/crops');
export const addCrop = (data) => api.post('/api/crops', data);

// Fertilizers API
export const getFertilizers = () => api.get('/api/fertilizers');
export const applyFertilizer = (data) => api.post('/api/fertilizers/apply', data);

// Sales API
export const getSales = () => api.get('/api/sales');
export const addSale = (data) => api.post('/api/sales', data);

// Dashboard API
export const getDashboardStats = () => api.get('/api/dashboard');

export default api;

