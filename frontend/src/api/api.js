import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API_BASE = `${BACKEND_URL}/api/v1`;

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getUser: (userId) => api.get(`/users/${userId}`)
};

export const vehicleAPI = {
  getVehicles: (params) => api.get('/vehicles', { params }),
  getVehicle: (id) => api.get(`/vehicles/${id}`),
  createVehicle: (data, userId) => api.post(`/vehicles?user_id=${userId}`, data),
  getFeatured: () => api.get('/vehicles/featured/list'),
  getMakes: (vehicleType) => api.get('/search/makes', { params: { vehicle_type: vehicleType } }),
  getModels: (make, vehicleType) => api.get('/search/models', { params: { make, vehicle_type: vehicleType } }),
  getCities: () => api.get('/search/cities')
};

export const bookingAPI = {
  createBooking: (data, userId) => api.post(`/bookings?user_id=${userId}`, data),
  getBookings: (userId) => api.get(`/bookings?user_id=${userId}`)
};

export const wishlistAPI = {
  addToWishlist: (vehicleId, userId) => api.post(`/wishlist?user_id=${userId}`, { vehicle_id: vehicleId }),
  removeFromWishlist: (vehicleId, userId) => api.delete(`/wishlist/${vehicleId}?user_id=${userId}`),
  getWishlist: (userId) => api.get(`/wishlist?user_id=${userId}`)
};

export const compareAPI = {
  addToCompare: (vehicleId, userId) => api.post(`/compare?user_id=${userId}`, { vehicle_id: vehicleId }),
  removeFromCompare: (vehicleId, userId) => api.delete(`/compare/${vehicleId}?user_id=${userId}`),
  getCompare: (userId) => api.get(`/compare?user_id=${userId}`)
};

export const transactionAPI = {
  createTransaction: (data, userId) => api.post(`/transactions?user_id=${userId}`, data),
  getTransactions: (userId) => api.get(`/transactions?user_id=${userId}`)
};

export const sellerAPI = {
  getVehicles: (userId) => api.get(`/seller/vehicles?user_id=${userId}`),
  getStats: (userId) => api.get(`/seller/stats?user_id=${userId}`)
};

export const uploadAPI = {
  uploadVehicleImage: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    return api.post('/upload/vehicle-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  }
};

export default api;
