import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import AccueilView from '@/views/AccueilView.vue';
import { tables } from '@/views/admin/tables';

// meta.connecte : il faut être connecté
// meta.admin    : il faut être administrateur
// meta.invite   : page réservée aux visiteurs non connectés (connexion, inscription)
const routes = [
  { path: '/', name: 'accueil', component: AccueilView },
  { path: '/connexion', name: 'connexion', component: () => import('@/views/ConnexionView.vue'), meta: { invite: true } },
  { path: '/inscription', name: 'inscription', component: () => import('@/views/InscriptionView.vue'), meta: { invite: true } },
  { path: '/produits', name: 'produits', component: () => import('@/views/ProduitsView.vue') },
  { path: '/produits/:id', name: 'produit', component: () => import('@/views/ProduitDetailView.vue') },
  { path: '/categories', name: 'categories', component: () => import('@/views/CategoriesView.vue') },
  { path: '/panier', name: 'panier', component: () => import('@/views/PanierView.vue') },
  { path: '/commandes', name: 'commandes', component: () => import('@/views/CommandesView.vue'), meta: { connecte: true } },
  // Une seule page d'administration pour les 7 tables (voir views/admin/tables.js)
  {
    path: '/admin/:table',
    name: 'admin',
    component: () => import('@/views/admin/AdminTableView.vue'),
    props: true,
    meta: { admin: true },
  },
  { path: '/interdit', name: 'interdit', component: () => import('@/views/InterditView.vue') },
  { path: '/:pathMatch(.*)*', name: 'introuvable', component: () => import('@/views/IntrouvableView.vue') },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

// Garde de navigation : authentification et autorisations
router.beforeEach((to) => {
  const auth = useAuthStore();

  if ((to.meta.connecte || to.meta.admin) && !auth.estConnecte) {
    return { name: 'connexion', query: { redirect: to.fullPath } };
  }
  if (to.meta.admin && !auth.estAdmin) {
    return { name: 'interdit' };
  }
  // Table d'administration inconnue (ex. : /admin/abc) -> page 404
  if (to.name === 'admin' && !(to.params.table in tables)) {
    return { name: 'introuvable', params: { pathMatch: to.path.substring(1).split('/') } };
  }
  if (to.meta.invite && auth.estConnecte) {
    return { name: 'accueil' };
  }
  return true;
});

export default router;
