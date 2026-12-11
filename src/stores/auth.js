import { defineStore } from 'pinia';
import { authService } from '@/services';

// Lit une valeur JSON du localStorage sans planter si elle est invalide
const lireJSON = (cle) => {
  try {
    return JSON.parse(localStorage.getItem(cle));
  } catch {
    return null;
  }
};

// Store d'authentification : jeton JWT + utilisateur connecté
export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token'),
    utilisateur: lireJSON('utilisateur'),
  }),

  getters: {
    estConnecte: (state) => !!state.token,
    // Un administrateur a un rôle dont le nom contient "admin"
    estAdmin: (state) => /admin/i.test(state.utilisateur?.role?.nom || ''),
    nomComplet: (state) =>
      state.utilisateur ? `${state.utilisateur.prenom} ${state.utilisateur.nom}` : '',
  },

  actions: {
    async connexion(email, mot_de_passe) {
      const { data } = await authService.connexion(email, mot_de_passe);
      this.token = data.token;
      this.utilisateur = data.utilisateur;
      localStorage.setItem('token', data.token);
      localStorage.setItem('utilisateur', JSON.stringify(data.utilisateur));
    },

    async inscription(infos) {
      await authService.inscription(infos);
      // Après l'inscription, on connecte directement l'utilisateur
      await this.connexion(infos.email, infos.mot_de_passe);
    },

    deconnexion() {
      this.token = null;
      this.utilisateur = null;
      localStorage.removeItem('token');
      localStorage.removeItem('utilisateur');
    },
  },
});
