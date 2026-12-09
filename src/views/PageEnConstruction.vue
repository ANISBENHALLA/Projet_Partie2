<script setup>
import { useRoute } from 'vue-router';

// Page temporaire : sera remplacée par les vraies pages (semaines du 30 novembre et du 7 décembre)
const route = useRoute();
</script>

<template>
  <div class="container py-5 text-center">
    <h1 class="h3">{{ route.meta.titre }}</h1>
    <p class="text-muted">Cette page est en construction.</p>
  </div>
</template>
