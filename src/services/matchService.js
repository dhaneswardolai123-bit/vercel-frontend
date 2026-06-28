import axios from 'axios';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/matches';

// Add token to requests
axios.interceptors.request.use(config => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

export const getMatches = async () => {
  const response = await axios.get(API_URL);
  return response.data;
};

export const createMatch = async (matchData) => {
  const response = await axios.post(API_URL, matchData);
  return response.data;
};

export const getMatchById = async (id) => {
  const response = await axios.get(`${API_URL}/${id}`);
  return response.data;
};

export const updateMatch = async (id, matchData) => {
  const response = await axios.put(`${API_URL}/${id}`, matchData);
  return response.data;
};

export const undoLastBall = async (id) => {
  const response = await axios.post(`${API_URL}/${id}/undo`);
  return response.data;
};

export const deleteMatch = async (id) => {
  const response = await axios.delete(`${API_URL}/${id}`);
  return response.data;
};
