import api from './api';

// Routes : /api/avis (id_produit permet de filtrer les avis d'un produit)
const getAll = (page = 1, limit = 10, id_produit = null) => api.get('/avis', { params: { page, limit, id_produit } });
const getById = (id) => api.get(`/avis/${id}`);
const create = (avis) => api.post('/avis', avis);
const update = (id, avis) => api.put(`/avis/${id}`, avis);
const remove = (id) => api.delete(`/avis/${id}`);

export default { getAll, getById, create, update, remove };
