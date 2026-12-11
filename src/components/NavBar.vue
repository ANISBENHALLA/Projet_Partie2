<script setup>
import { watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { usePanierStore } from '@/stores/panier';

const auth = useAuthStore();
const panier = usePanierStore();
const route = useRoute();
const router = useRouter();

const liensAdmin = [
  { to: '/admin/produits', texte: 'Produits' },
  { to: '/admin/categories', texte: 'Catégories' },
  { to: '/admin/commandes', texte: 'Commandes' },
  { to: '/admin/lignes-commande', texte: 'Lignes de commande' },
  { to: '/admin/avis', texte: 'Avis' },
  { to: '/admin/utilisateurs', texte: 'Utilisateurs' },
  { to: '/admin/roles', texte: 'Rôles' },
];

// Sur mobile : referme le menu après un clic sur un lien
watch(
  () => route.fullPath,
  () => {
    const menu = document.getElementById('menuPrincipal');
    if (menu?.classList.contains('show')) {
      menu.classList.remove('show');
      const bouton = document.querySelector('[data-bs-target="#menuPrincipal"]');
      bouton?.classList.add('collapsed');
      bouton?.setAttribute('aria-expanded', 'false');
    }
  }
);

const seDeconnecter = () => {
  auth.deconnexion();
  router.push('/');
};
</script>

<template>
  <nav class="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
    <div class="container">
      <RouterLink class="navbar-brand fw-bold" to="/">Boutique en ligne</RouterLink>

      <!-- Bouton du menu sur mobile -->
      <button
        class="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#menuPrincipal"
        aria-controls="menuPrincipal"
        aria-expanded="false"
        aria-label="Ouvrir le menu"
      >
        <span class="navbar-toggler-icon"></span>
      </button>

      <div id="menuPrincipal" class="collapse navbar-collapse">
        <ul class="navbar-nav me-auto">
          <li class="nav-item"><RouterLink class="nav-link" to="/">Accueil</RouterLink></li>
          <li class="nav-item"><RouterLink class="nav-link" to="/produits">Produits</RouterLink></li>
          <li class="nav-item"><RouterLink class="nav-link" to="/categories">Catégories</RouterLink></li>
          <li v-if="auth.estConnecte" class="nav-item">
            <RouterLink class="nav-link" to="/commandes">Mes commandes</RouterLink>
          </li>
          <!-- Menu visible seulement pour les administrateurs -->
          <li v-if="auth.estAdmin" class="nav-item dropdown">
            <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
              Administration
            </a>
            <ul class="dropdown-menu">
              <li v-for="lien in liensAdmin" :key="lien.to">
                <RouterLink class="dropdown-item" :to="lien.to">{{ lien.texte }}</RouterLink>
              </li>
            </ul>
          </li>
        </ul>

        <div class="d-flex flex-wrap align-items-lg-center gap-2 py-2 py-lg-0">
          <RouterLink class="btn btn-outline-light position-relative" to="/panier">
            Panier
            <span v-if="panier.nombreArticles" class="badge rounded-pill text-bg-warning ms-1">
              {{ panier.nombreArticles }}
            </span>
          </RouterLink>

          <template v-if="auth.estConnecte">
            <span class="navbar-text text-light small px-lg-2">
              {{ auth.nomComplet }}
              <span v-if="auth.estAdmin" class="badge text-bg-info ms-1">Admin</span>
            </span>
            <button type="button" class="btn btn-outline-warning" @click="seDeconnecter">Déconnexion</button>
          </template>
          <template v-else>
            <RouterLink class="btn btn-outline-light" to="/connexion">Connexion</RouterLink>
            <RouterLink class="btn btn-primary" to="/inscription">Inscription</RouterLink>
          </template>
        </div>
      </div>
    </div>
  </nav>
</template>
