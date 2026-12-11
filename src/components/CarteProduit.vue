<script setup>
import { RouterLink } from 'vue-router';
import { urlImage } from '@/services';
import { prix } from '@/utils/format';

defineProps({
  produit: { type: Object, required: true },
});
</script>

<template>
  <div class="card h-100 shadow-sm">
    <RouterLink :to="`/produits/${produit.id_produit}`">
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
    </RouterLink>
    <div class="card-body d-flex flex-column">
      <small class="text-muted">{{ produit.categorie?.nom }}</small>
      <h3 class="card-title fs-6 mt-1">{{ produit.nom }}</h3>
      <p class="fw-bold text-primary mb-1">{{ prix(produit.prix) }}</p>
      <p class="small mb-3" :class="produit.stock > 0 ? 'text-success' : 'text-danger'">
        {{ produit.stock > 0 ? `En stock (${produit.stock})` : 'Rupture de stock' }}
      </p>
      <RouterLink :to="`/produits/${produit.id_produit}`" class="btn btn-dark btn-sm mt-auto">Voir le produit</RouterLink>
    </div>
  </div>
</template>
