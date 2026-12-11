<script setup>
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { categorieService, urlImage } from '@/services';
import PaginationNav from '@/components/PaginationNav.vue';

const categories = ref([]);
const page = ref(1);
const totalPages = ref(1);
const chargement = ref(true);
const erreur = ref('');

const charger = async () => {
  chargement.value = true;
  try {
    const { data } = await categorieService.getAll(page.value, 12);
    categories.value = data.data;
    totalPages.value = data.totalPages;
  } catch {
    erreur.value = 'Impossible de charger les catégories.';
  } finally {
    chargement.value = false;
  }
};

const changerPage = (p) => {
  page.value = p;
  charger();
};

onMounted(charger);
</script>

<template>
  <div class="container py-4">
    <h1 class="h2 mb-4">Catégories</h1>

    <div v-if="chargement" class="text-center py-5">
      <div class="spinner-border text-primary" role="status"><span class="visually-hidden">Chargement…</span></div>
    </div>
    <div v-else-if="erreur" class="alert alert-danger">{{ erreur }}</div>
    <template v-else>
      <p v-if="categories.length === 0" class="text-muted">Aucune catégorie.</p>
      <div class="row g-3 mb-4">
        <div v-for="c in categories" :key="c.id_categorie" class="col-12 col-sm-6 col-lg-4">
          <RouterLink :to="{ path: '/produits', query: { categorie: c.id_categorie } }" class="card h-100 text-decoration-none text-dark shadow-sm">
            <img v-if="c.image" :src="urlImage(c.image)" class="card-img-top object-fit-cover" style="height: 160px" :alt="c.nom" />
            <div class="card-body">
              <h2 class="h5">{{ c.nom }}</h2>
              <p class="text-muted small mb-0">{{ c.description }}</p>
            </div>
          </RouterLink>
        </div>
      </div>
      <PaginationNav :page="page" :total-pages="totalPages" @changer="changerPage" />
    </template>
  </div>
</template>
