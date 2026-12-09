<script setup>
const annee = new Date().getFullYear();
</script>

<template>
  <footer class="bg-dark text-light py-4 mt-5">
    <div class="container d-flex flex-wrap justify-content-between gap-2 small">
      <span>© {{ annee }} Boutique en ligne – Projet de conception web, Collège La Cité</span>
      <span>Photos : Unsplash</span>
    </div>
  </footer>
</template>
