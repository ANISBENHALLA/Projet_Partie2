import api from './api';

// Routes : /api/roles
const getAll = (page = 1, limit = 10) => api.get('/roles', { params: { page, limit } });
const getById = (id) => api.get(`/roles/${id}`);
const create = (role) => api.post('/roles', role);
const update = (id, role) => api.put(`/roles/${id}`, role);
const remove = (id) => api.delete(`/roles/${id}`);

export default { getAll, getById, create, update, remove };
