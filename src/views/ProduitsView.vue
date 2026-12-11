<script setup>
import { ref, watch, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { produitService, categorieService } from '@/services';
import CarteProduit from '@/components/CarteProduit.vue';
import PaginationNav from '@/components/PaginationNav.vue';

const route = useRoute();
const router = useRouter();

const produits = ref([]);
const categories = ref([]);
const totalPages = ref(1);
const total = ref(0);
const chargement = ref(true);
const erreur = ref('');

// La page et la catégorie sont dans l'URL (?page=2&categorie=1) : on peut partager le lien
const charger = async () => {
  chargement.value = true;
  erreur.value = '';
  try {
    const page = Number(route.query.page) || 1;
    const categorie = route.query.categorie || null;
    const { data } = await produitService.getAll(page, 12, categorie);
    produits.value = data.data;
    totalPages.value = data.totalPages;
    total.value = data.total;
  } catch {
    erreur.value = 'Impossible de charger les produits.';
  } finally {
    chargement.value = false;
  }
};

const changerPage = (page) => router.push({ query: { ...route.query, page } });

const changerCategorie = (e) => {
  const categorie = e.target.value || undefined;
  router.push({ query: { categorie } });
};

onMounted(async () => {
  try {
    const { data } = await categorieService.getAll(1, 100);
    categories.value = data.data;
  } catch {
    // le filtre reste vide, la liste des produits fonctionne quand même
  }
});

watch(() => route.query, charger, { immediate: true });
</script>

<template>
  <div class="container py-4">
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      <div>
        <h1 class="h2 mb-0">Produits</h1>
        <small class="text-muted">{{ total }} produit(s)</small>
      </div>
      <div class="col-12 col-sm-6 col-md-4">
        <label for="filtreCategorie" class="form-label small mb-1">Catégorie</label>
        <select id="filtreCategorie" class="form-select" :value="route.query.categorie || ''" @change="changerCategorie">
          <option value="">Toutes les catégories</option>
          <option v-for="c in categories" :key="c.id_categorie" :value="String(c.id_categorie)">{{ c.nom }}</option>
        </select>
      </div>
    </div>

    <div v-if="chargement" class="text-center py-5">
      <div class="spinner-border text-primary" role="status"><span class="visually-hidden">Chargement…</span></div>
    </div>
    <div v-else-if="erreur" class="alert alert-danger">{{ erreur }}</div>
    <template v-else>
      <p v-if="produits.length === 0" class="text-muted">Aucun produit trouvé.</p>
      <div class="row g-3 mb-4">
        <div v-for="produit in produits" :key="produit.id_produit" class="col-6 col-md-4 col-lg-3">
          <CarteProduit :produit="produit" />
        </div>
      </div>
      <PaginationNav :page="Number(route.query.page) || 1" :total-pages="totalPages" @changer="changerPage" />
    </template>
  </div>
</template>
