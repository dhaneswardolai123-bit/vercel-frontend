import axios from 'axios';

const API_URL = (import.meta.env.VITE_API_BASE_URL ? `${import.meta.env.VITE_API_BASE_URL}/auth` : 'http://localhost:5000/api/auth');

export const register = async (phoneNumber, password) => {
  const response = await axios.post(`${API_URL}/register`, { phoneNumber, password });
  if (response.data.token) {
    localStorage.setItem('user', JSON.stringify(response.data));
  }
  return response.data;
};

export const login = async (phoneNumber, password) => {
  const response = await axios.post(`${API_URL}/login`, { phoneNumber, password });
  if (response.data.token) {
    localStorage.setItem('user', JSON.stringify(response.data));
  }
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('user');
};

export const getCurrentUser = () => {
  return JSON.parse(localStorage.getItem('user'));
};
