import api from './api';

// Routes : /api/avis
const getAll = (page = 1, limit = 10) => api.get('/avis', { params: { page, limit } });
const getById = (id) => api.get(`/avis/${id}`);
const create = (avis) => api.post('/avis', avis);
const update = (id, avis) => api.put(`/avis/${id}`, avis);
const remove = (id) => api.delete(`/avis/${id}`);

export default { getAll, getById, create, update, remove };
