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

// ============================================
// Clients
// ============================================
export const getClients   = ()       => API.get('/clients');
export const addClient    = (data)   => API.post('/clients', data);
export const updateClient = (id, d)  => API.put(`/clients/${id}`, d);
export const deleteClient = (id)     => API.delete(`/clients/${id}`);

// ============================================
// Messages
// ============================================
export const getHistory      = (cid)  => API.get(`/messages/history/${cid}`);
export const sendMessage     = (data) => API.post('/messages/send', data);
export const simulateMessage = (data) => API.post('/messages/simulate', data);

// ============================================
// Automation Rules
// ============================================
export const getRules    = ()        => API.get('/automation-rules');
export const addRule     = (data)    => API.post('/automation-rules', data);
export const updateRule  = (id, d)   => API.put(`/automation-rules/${id}`, d);
export const deleteRule  = (id)      => API.delete(`/automation-rules/${id}`);

// ============================================
// Dashboard
// ============================================
export const getStats    = ()        => API.get('/dashboard/stats');

// ============================================
// ✅ AGENT IA - Config Wizard
// ============================================
export const getAgentConfig    = ()        => API.get('/agent/config');
export const saveAgentStep     = (data)    => API.post('/agent/save-step', data);
export const activateAgent     = ()        => API.post('/agent/activate');
export const deactivateAgent   = ()        => API.post('/agent/deactivate');
export const resetAgent        = ()        => API.post('/agent/reset');

// ============================================
// ✅ PRODUITS
// ============================================
export const getProduits        = (params)  => API.get('/produits', { params });
export const getProduit         = (id)      => API.get(`/produits/${id}`);
export const addProduit         = (data)    => API.post('/produits', data);
export const updateProduit      = (id, d)   => API.put(`/produits/${id}`, d);
export const deleteProduit      = (id)      => API.delete(`/produits/${id}`);
export const importProduits     = (data)    => API.post('/produits/import', data);
export const toggleProduit      = (id)      => API.post(`/produits/${id}/toggle`);
export const uploadProduitImage = (formData) => API.post('/produits/upload-image', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});

// ============================================
// ✅ COMMANDES
// ============================================
export const getCommandes         = (params)        => API.get('/commandes', { params });
export const getCommande          = (id)            => API.get(`/commandes/${id}`);
export const addCommande          = (data)          => API.post('/commandes', data);
export const updateCommande       = (id, d)         => API.put(`/commandes/${id}`, d);
export const deleteCommande       = (id)            => API.delete(`/commandes/${id}`);
export const changeStatusCommande = (id, status)    => API.post(`/commandes/${id}/status`, { status });

// ============================================
// ✅ FAQs
// ============================================
export const getFaqs           = ()        => API.get('/faqs');
export const getFaq            = (id)      => API.get(`/faqs/${id}`);
export const addFaq            = (data)    => API.post('/faqs', data);
export const updateFaq         = (id, d)   => API.put(`/faqs/${id}`, d);
export const deleteFaq         = (id)      => API.delete(`/faqs/${id}`);
export const bulkAddFaqs       = (data)    => API.post('/faqs/bulk', data);
export const reorderFaqs       = (data)    => API.post('/faqs/reorder', data);

export default API;