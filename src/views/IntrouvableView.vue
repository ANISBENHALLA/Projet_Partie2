<script setup>
import { RouterLink } from 'vue-router';
</script>

<template>
  <div class="container py-5 text-center">
    <p class="display-4 fw-bold text-secondary">404</p>
    <h1 class="h3">Page introuvable</h1>
    <p class="text-muted">La page demandée n'existe pas.</p>
    <RouterLink to="/" class="btn btn-primary">Retour à l'accueil</RouterLink>
  </div>
</template>
