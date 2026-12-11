import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import api from './services/api';
import { useAuthStore } from './stores/auth';

// Bootstrap (CSS + JS pour le menu mobile)
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './assets/main.css';

const app = createApp(App);
app.use(createPinia());
app.use(router);

// Si le jeton est expiré ou invalide (401), on déconnecte l'utilisateur
api.interceptors.response.use(
  (reponse) => reponse,
  (erreur) => {
    const auth = useAuthStore();
    const urlConnexion = erreur.config?.url?.includes('/auth/');
    if (erreur.response?.status === 401 && auth.estConnecte && !urlConnexion) {
      auth.deconnexion();
      router.push({ name: 'connexion', query: { expire: '1' } });
    }
    return Promise.reject(erreur);
  }
);

app.mount('#app');
