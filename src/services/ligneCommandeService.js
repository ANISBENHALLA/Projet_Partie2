import api from './api';

// Routes : /api/lignes-commande
const getAll = (page = 1, limit = 10) => api.get('/lignes-commande', { params: { page, limit } });
const getById = (id) => api.get(`/lignes-commande/${id}`);
const create = (ligne) => api.post('/lignes-commande', ligne);
const update = (id, ligne) => api.put(`/lignes-commande/${id}`, ligne);
const remove = (id) => api.delete(`/lignes-commande/${id}`);

export default { getAll, getById, create, update, remove };
