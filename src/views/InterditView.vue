<script setup>
import { RouterLink } from 'vue-router';
</script>

<template>
  <div class="container py-5 text-center">
    <p class="display-4 fw-bold text-danger">403</p>
    <h1 class="h3">Accès refusé</h1>
    <p class="text-muted">Cette page est réservée aux administrateurs.</p>
    <RouterLink to="/" class="btn btn-primary">Retour à l'accueil</RouterLink>
  </div>
</template>
