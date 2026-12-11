import api, { versFormData } from './api';

// Routes : /api/categories (l'image est envoyée en form-data dans le champ "image")
const getAll = (page = 1, limit = 10) => api.get('/categories', { params: { page, limit } });
const getById = (id) => api.get(`/categories/${id}`);
const create = (categorie) => api.post('/categories', versFormData(categorie));
const update = (id, categorie) => api.put(`/categories/${id}`, versFormData(categorie));
const remove = (id) => api.delete(`/categories/${id}`);

export default { getAll, getById, create, update, remove };
