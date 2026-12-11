<script setup>
import { computed } from 'vue';

const props = defineProps({
  page: { type: Number, required: true },
  totalPages: { type: Number, required: true },
});
const emit = defineEmits(['changer']);

// Affiche au plus 5 numéros de page autour de la page courante
const pages = computed(() => {
  const debut = Math.max(1, Math.min(props.page - 2, props.totalPages - 4));
  const fin = Math.min(props.totalPages, debut + 4);
  const liste = [];
  for (let i = debut; i <= fin; i++) liste.push(i);
  return liste;
});

const aller = (p) => {
  if (p >= 1 && p <= props.totalPages && p !== props.page) emit('changer', p);
};
</script>

<template>
  <nav v-if="totalPages > 1" aria-label="Pagination">
    <ul class="pagination justify-content-center flex-wrap mb-0">
      <li class="page-item" :class="{ disabled: page === 1 }">
        <button type="button" class="page-link" @click="aller(page - 1)">« Préc.</button>
      </li>
      <li v-for="p in pages" :key="p" class="page-item" :class="{ active: p === page }">
        <button type="button" class="page-link" @click="aller(p)">{{ p }}</button>
      </li>
      <li class="page-item" :class="{ disabled: page === totalPages }">
        <button type="button" class="page-link" @click="aller(page + 1)">Suiv. »</button>
      </li>
    </ul>
  </nav>
</template>
