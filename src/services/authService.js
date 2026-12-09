import api from './api';

// POST /api/auth/inscription
const inscription = (utilisateur) => api.post('/auth/inscription', utilisateur);

// POST /api/auth/connexion -> { token, utilisateur }
const connexion = (email, mot_de_passe) => api.post('/auth/connexion', { email, mot_de_passe });

export default { inscription, connexion };
