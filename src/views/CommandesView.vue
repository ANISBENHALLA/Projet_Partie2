<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { commandeService } from '@/services';
import { prix, date } from '@/utils/format';
import PaginationNav from '@/components/PaginationNav.vue';

const route = useRoute();

const commandes = ref([]);
const page = ref(1);
const totalPages = ref(1);
const chargement = ref(true);
const erreur = ref('');
const details = ref({}); // { id_commande: commande avec ses lignes }

const couleurStatut = (statut) =>
  ({ livrée: 'success', expédiée: 'info', annulée: 'danger', payée: 'primary' })[statut] || 'secondary';

const charger = async () => {
  chargement.value = true;
  try {
    // Le backend renvoie seulement les commandes de l'utilisateur connecté
    const { data } = await commandeService.getAll(page.value, 10);
    commandes.value = data.data;
    totalPages.value = data.totalPages;
  } catch {
    erreur.value = 'Impossible de charger vos commandes.';
  } finally {
    chargement.value = false;
  }
};

const basculerDetails = async (id) => {
  if (details.value[id]) {
    delete details.value[id];
    return;
  }
  const { data } = await commandeService.getById(id);
  details.value[id] = data;
};

const changerPage = (p) => {
  page.value = p;
  charger();
};

onMounted(charger);
</script>

<template>
  <div class="container py-4">
    <h1 class="h2 mb-4">Mes commandes</h1>

    <div v-if="route.query.nouvelle" class="alert alert-success">
      Merci ! Votre commande n° {{ route.query.nouvelle }} a été enregistrée.
    </div>

    <div v-if="chargement" class="text-center py-5">
      <div class="spinner-border text-primary" role="status"><span class="visually-hidden">Chargement…</span></div>
    </div>
    <div v-else-if="erreur" class="alert alert-danger">{{ erreur }}</div>

    <template v-else>
      <div v-if="commandes.length === 0" class="text-center py-5">
        <p class="text-muted">Vous n'avez encore aucune commande.</p>
        <RouterLink to="/produits" class="btn btn-primary">Commencer vos achats</RouterLink>
      </div>

      <div v-for="c in commandes" :key="c.id_commande" class="card mb-3">
        <div class="card-body">
          <div class="row g-2 align-items-center">
            <div class="col-6 col-md-2 fw-semibold">N° {{ c.id_commande }}</div>
            <div class="col-6 col-md-3 text-md-start text-end small text-muted">{{ date(c.date_commande) }}</div>
            <div class="col-6 col-md-2"><span class="badge" :class="`text-bg-${couleurStatut(c.statut)}`">{{ c.statut }}</span></div>
            <div class="col-6 col-md-2 text-md-start text-end fw-bold">{{ prix(c.total) }}</div>
            <div class="col-12 col-md-3 text-md-end">
              <button type="button" class="btn btn-sm btn-outline-dark w-100 w-md-auto" @click="basculerDetails(c.id_commande)">
                {{ details[c.id_commande] ? 'Masquer' : 'Voir les détails' }}
              </button>
            </div>
          </div>

          <div v-if="details[c.id_commande]" class="mt-3">
            <p class="small text-muted mb-2">Livraison : {{ details[c.id_commande].adresse_livraison }}</p>
            <div class="table-responsive">
              <table class="table table-sm align-middle mb-0">
                <thead>
                  <tr><th>Produit</th><th class="text-center">Qté</th><th class="text-end">Prix unitaire</th><th class="text-end">Sous-total</th></tr>
                </thead>
                <tbody>
                  <tr v-for="l in details[c.id_commande].lignes" :key="l.id_ligne_commande">
                    <td>{{ l.produit?.nom || `Produit ${l.id_produit}` }}</td>
                    <td class="text-center">{{ l.quantite }}</td>
                    <td class="text-end">{{ prix(l.prix_unitaire) }}</td>
                    <td class="text-end">{{ prix(l.prix_unitaire * l.quantite) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <PaginationNav :page="page" :total-pages="totalPages" @changer="changerPage" />
    </template>
  </div>
</template>
