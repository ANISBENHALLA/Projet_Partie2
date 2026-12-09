<script setup>
import { RouterLink } from 'vue-router';
import { urlImage } from '@/services';

defineProps({
  produit: { type: Object, required: true },
});
</script>

<template>
  <div class="card h-100 shadow-sm">
    <img
      v-if="produit.image"
      :src="urlImage(produit.image)"
      class="card-img-top object-fit-cover"
      style="height: 180px"
      :alt="produit.nom"
    />
    <div v-else class="bg-secondary-subtle d-flex align-items-center justify-content-center" style="height: 180px">
      <span class="text-muted small">Pas d'image</span>
    </div>
    <div class="card-body d-flex flex-column">
      <small class="text-muted">{{ produit.categorie?.nom }}</small>
      <h5 class="card-title fs-6 mt-1">{{ produit.nom }}</h5>
      <p class="fw-bold text-primary mb-3">{{ Number(produit.prix).toFixed(2) }} $</p>
      <RouterLink :to="`/produits/${produit.id_produit}`" class="btn btn-dark btn-sm mt-auto">Voir le produit</RouterLink>
    </div>
  </div>
</template>
