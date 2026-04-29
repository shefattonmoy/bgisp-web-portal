// src/api.js
import axios from 'axios';

// Set up Axios instance with Django backend URL
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL, // Reads from Vite's .env
  withCredentials: true, // Needed for Django session/auth cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

// Optional: Add request/response interceptors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirect to login if unauthorized (adjust as needed)
      window.location.href = '/login'; 
    }
    return Promise.reject(error);
  }
);

export default api;
