import api, { versFormData } from './api';

// Routes : /api/utilisateurs (l'image est envoyée en form-data dans le champ "photo")
const getAll = (page = 1, limit = 10) => api.get('/utilisateurs', { params: { page, limit } });
const getById = (id) => api.get(`/utilisateurs/${id}`);
const create = (utilisateur) => api.post('/utilisateurs', versFormData(utilisateur));
const update = (id, utilisateur) => api.put(`/utilisateurs/${id}`, versFormData(utilisateur));
const remove = (id) => api.delete(`/utilisateurs/${id}`);

export default { getAll, getById, create, update, remove };
