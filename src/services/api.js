import axios from 'axios';

const API = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  headers: { 'Content-Type': 'application/json' },
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Clients
export const getClients   = ()       => API.get('/clients');
export const addClient    = (data)   => API.post('/clients', data);
export const updateClient = (id, d)  => API.put(`/clients/${id}`, d);
export const deleteClient = (id)     => API.delete(`/clients/${id}`);

// Messages
export const getHistory     = (cid)  => API.get(`/messages/history/${cid}`);
export const sendMessage    = (data) => API.post('/messages/send', data);
export const simulateMessage = (data)=> API.post('/messages/simulate', data);

// Automation Rules
export const getRules    = ()        => API.get('/automation-rules');
export const addRule     = (data)    => API.post('/automation-rules', data);
export const updateRule  = (id, d)   => API.put(`/automation-rules/${id}`, d);
export const deleteRule  = (id)      => API.delete(`/automation-rules/${id}`);

// Dashboard
export const getStats    = ()        => API.get('/dashboard/stats');

export default API;