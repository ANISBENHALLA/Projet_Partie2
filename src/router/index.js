import { createRouter, createWebHistory } from 'vue-router';
import AccueilView from '@/views/AccueilView.vue';
import PageEnConstruction from '@/views/PageEnConstruction.vue';

// Pages pas encore faites : elles affichent "en construction" pour que les menus fonctionnent
const aVenir = (path, titre) => ({ path, component: PageEnConstruction, meta: { titre } });

const routes = [
  { path: '/', name: 'accueil', component: AccueilView },
  aVenir('/produits', 'Produits'),
  aVenir('/produits/:id', 'Détail du produit'),
  aVenir('/categories', 'Catégories'),
  aVenir('/categories/:id', 'Produits de la catégorie'),
  aVenir('/commandes', 'Mes commandes'),
  aVenir('/connexion', 'Connexion'),
  aVenir('/inscription', 'Inscription'),
  aVenir('/admin/produits', 'Gestion des produits'),
  aVenir('/admin/categories', 'Gestion des catégories'),
  aVenir('/admin/commandes', 'Gestion des commandes'),
  aVenir('/admin/lignes-commande', 'Gestion des lignes de commande'),
  aVenir('/admin/avis', 'Gestion des avis'),
  aVenir('/admin/utilisateurs', 'Gestion des utilisateurs'),
  aVenir('/admin/roles', 'Gestion des rôles'),
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

export default router;
