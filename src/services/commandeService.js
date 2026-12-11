import api from './api';

// Routes : /api/commandes
const getAll = (page = 1, limit = 10) => api.get('/commandes', { params: { page, limit } });
const getById = (id) => api.get(`/commandes/${id}`);
const create = (commande) => api.post('/commandes', commande);
const update = (id, commande) => api.put(`/commandes/${id}`, commande);
const remove = (id) => api.delete(`/commandes/${id}`);

export default { getAll, getById, create, update, remove };
