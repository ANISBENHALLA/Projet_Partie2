<script setup>
import { RouterView } from 'vue-router';
import NavBar from '@/components/NavBar.vue';
import PiedDePage from '@/components/PiedDePage.vue';
</script>

<template>
  <div class="d-flex flex-column min-vh-100">
    <NavBar />
    <main class="flex-grow-1">
      <RouterView />
    </main>
    <PiedDePage />
  </div>
</template>
