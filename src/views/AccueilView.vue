<script setup>
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { categorieService, produitService, urlImage } from '@/services';
import CarteProduit from '@/components/CarteProduit.vue';

const categories = ref([]);
const produits = ref([]);
const chargement = ref(true);
const erreur = ref('');
// Bannière : mettre une image libre de droits dans public/images/banniere.jpg
const banniereOk = ref(true);
const imageBanniere = '/images/banniere.jpg';

onMounted(async () => {
  try {
    // Les deux requêtes en même temps
    const [repCategories, repProduits] = await Promise.all([
      categorieService.getAll(1, 4),
      produitService.getAll(1, 8),
    ]);
    categories.value = repCategories.data.data;
    produits.value = repProduits.data.data;
  } catch (e) {
    erreur.value = "Impossible de charger les données. Vérifiez que le backend est démarré.";
  } finally {
    chargement.value = false;
  }
});
</script>

<template>
  <!-- Bannière -->
  <section class="bg-light border-bottom">
    <div class="container py-5">
      <div class="row align-items-center g-4">
        <div class="col-md-6">
          <p class="text-uppercase text-primary fw-semibold small mb-2">Boutique en ligne</p>
          <h1 class="display-5 fw-bold">Tout pour votre ordinateur</h1>
          <p class="lead text-muted">Claviers, souris, écrans et accessoires informatiques, livrés chez vous.</p>
          <div class="d-flex flex-wrap gap-2">
            <RouterLink to="/produits" class="btn btn-primary btn-lg">Voir les produits</RouterLink>
            <RouterLink to="/inscription" class="btn btn-outline-dark btn-lg">Créer un compte</RouterLink>
          </div>
        </div>
        <div class="col-md-6">
          <img
            v-if="banniereOk"
            :src="imageBanniere"
            class="img-fluid rounded-3 shadow"
            alt="Bureau avec ordinateur et accessoires"
            @error="banniereOk = false"
          />
          <div v-else class="bg-secondary-subtle rounded-3 d-flex align-items-center justify-content-center" style="height: 280px">
            <span class="text-muted">Ajoutez public/images/banniere.jpg</span>
          </div>
        </div>
      </div>
    </div>
  </section>

  <div class="container py-5">
    <div v-if="chargement" class="text-center py-5">
      <div class="spinner-border text-primary" role="status"><span class="visually-hidden">Chargement…</span></div>
    </div>

    <div v-else-if="erreur" class="alert alert-danger">{{ erreur }}</div>

    <template v-else>
      <!-- Catégories -->
      <section class="mb-5">
        <h2 class="h3 mb-3">Catégories</h2>
        <div class="row g-3">
          <div v-for="categorie in categories" :key="categorie.id_categorie" class="col-6 col-md-3">
            <RouterLink :to="{ path: '/produits', query: { categorie: categorie.id_categorie } }" class="card h-100 text-decoration-none text-dark">
              <img
                v-if="categorie.image"
                :src="urlImage(categorie.image)"
                class="card-img-top object-fit-cover"
                style="height: 120px"
                :alt="categorie.nom"
              />
              <div class="card-body">
                <h3 class="h6 mb-1">{{ categorie.nom }}</h3>
                <p class="small text-muted mb-0">{{ categorie.description }}</p>
              </div>
            </RouterLink>
          </div>
          <p v-if="categories.length === 0" class="text-muted">Aucune catégorie pour le moment.</p>
        </div>
      </section>

      <!-- Produits récents -->
      <section>
        <div class="d-flex justify-content-between align-items-baseline mb-3">
          <h2 class="h3 mb-0">Produits récents</h2>
          <RouterLink to="/produits">Tout voir →</RouterLink>
        </div>
        <div class="row g-3">
          <div v-for="produit in produits" :key="produit.id_produit" class="col-6 col-md-4 col-lg-3">
            <CarteProduit :produit="produit" />
          </div>
          <p v-if="produits.length === 0" class="text-muted">Aucun produit pour le moment.</p>
        </div>
      </section>
    </template>
  </div>
</template>
