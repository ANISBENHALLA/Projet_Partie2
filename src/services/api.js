import axios from 'axios';

// Instance axios partagée par tous les services
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
});

// Ajoute automatiquement le jeton JWT (s'il existe) dans chaque requête
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Construit l'URL complète d'une image enregistrée par multer (ex. : /uploads/123.png)
export const urlImage = (chemin) => {
  if (!chemin) return null;
  if (chemin.startsWith('http')) return chemin;
  const serveur = import.meta.env.VITE_SERVEUR_URL || 'http://localhost:3000';
  return `${serveur}${chemin}`;
};

// Transforme un objet en FormData (pour les routes qui reçoivent une image)
export const versFormData = (donnees) => {
  const formData = new FormData();
  Object.entries(donnees).forEach(([cle, valeur]) => {
    if (valeur !== undefined && valeur !== null) {
      formData.append(cle, valeur);
    }
  });
  return formData;
};

export default api;
