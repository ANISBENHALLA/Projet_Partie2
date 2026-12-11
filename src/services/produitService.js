import api, { versFormData } from './api';

// Routes : /api/produits (l'image est envoyée en form-data dans le champ "image")
const getAll = (page = 1, limit = 10, id_categorie = null) => api.get('/produits', { params: { page, limit, id_categorie } });
const getById = (id) => api.get(`/produits/${id}`);
const create = (produit) => api.post('/produits', versFormData(produit));
const update = (id, produit) => api.put(`/produits/${id}`, versFormData(produit));
const remove = (id) => api.delete(`/produits/${id}`);

export default { getAll, getById, create, update, remove };
