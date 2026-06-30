import axios from 'axios';

const API = axios.create({
  baseURL: window.location.origin.includes('localhost') ? 'http://localhost:9000' : '',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;
