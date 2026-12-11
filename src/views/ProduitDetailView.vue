<script setup>
import { ref, reactive, computed, watch } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { produitService, avisService, urlImage } from '@/services';
import { useAuthStore } from '@/stores/auth';
import { usePanierStore } from '@/stores/panier';
import { valider, obligatoire, entier, entre, maxLongueur, erreursServeur } from '@/utils/validation';
import { prix, date } from '@/utils/format';
import PaginationNav from '@/components/PaginationNav.vue';

const route = useRoute();
const auth = useAuthStore();
const panier = usePanierStore();

const produit = ref(null);
const chargement = ref(true);
const erreur = ref('');

// --- Ajout au panier ---
const quantite = ref(1);
const erreurQuantite = ref('');
const messagePanier = ref('');

const ajouterAuPanier = () => {
  messagePanier.value = '';
  const resultat = [obligatoire, entier, entre(1, produit.value.stock)]
    .map((regle) => regle(quantite.value))
    .find((r) => r !== true);
  erreurQuantite.value = resultat || '';
  if (resultat) return;
  panier.ajouter(produit.value, Number(quantite.value));
  messagePanier.value = `${quantite.value} × ${produit.value.nom} ajouté au panier.`;
};

// --- Avis ---
const avis = ref([]);
const pageAvis = ref(1);
const totalPagesAvis = ref(1);
const formAvis = reactive({ note: '5', commentaire: '' });
const erreursAvis = ref({});
const messageAvis = ref(''); // erreur
const succesAvis = ref('');
const envoiAvis = ref(false);

const moyenne = computed(() => {
  if (!avis.value.length) return null;
  return (avis.value.reduce((s, a) => s + a.note, 0) / avis.value.length).toFixed(1);
});

const etoiles = (note) => '★'.repeat(note) + '☆'.repeat(5 - note);

const chargerAvis = async () => {
  const { data } = await avisService.getAll(pageAvis.value, 5, route.params.id);
  avis.value = data.data;
  totalPagesAvis.value = data.totalPages;
};

const publierAvis = async () => {
  messageAvis.value = '';
  succesAvis.value = '';
  erreursAvis.value = valider(formAvis, {
    note: [obligatoire, entier, entre(1, 5)],
    commentaire: [maxLongueur(500)],
  });
  if (Object.keys(erreursAvis.value).length) return;

  envoiAvis.value = true;
  try {
    await avisService.create({
      note: Number(formAvis.note),
      commentaire: formAvis.commentaire,
      id_produit: produit.value.id_produit,
    });
    formAvis.note = '5';
    formAvis.commentaire = '';
    pageAvis.value = 1;
    await chargerAvis();
    succesAvis.value = 'Merci pour votre avis !';
  } catch (e) {
    const { parChamp, message } = erreursServeur(e);
    erreursAvis.value = parChamp;
    messageAvis.value = message;
  } finally {
    envoiAvis.value = false;
  }
};

const peutSupprimer = (a) => auth.estAdmin || a.id_utilisateur === auth.utilisateur?.id_utilisateur;

const supprimerAvis = async (a) => {
  if (!confirm('Supprimer cet avis ?')) return;
  await avisService.remove(a.id_avis);
  await chargerAvis();
};

const changerPageAvis = (p) => {
  pageAvis.value = p;
  chargerAvis();
};

const charger = async () => {
  chargement.value = true;
  erreur.value = '';
  try {
    const { data } = await produitService.getById(route.params.id);
    produit.value = data;
    quantite.value = 1;
    pageAvis.value = 1;
    await chargerAvis();
  } catch (e) {
    erreur.value = e.response?.status === 404 ? 'Ce produit n’existe pas.' : 'Impossible de charger le produit.';
  } finally {
    chargement.value = false;
  }
};

watch(() => route.params.id, charger, { immediate: true });
</script>

<template>
  <div class="container py-4">
    <div v-if="chargement" class="text-center py-5">
      <div class="spinner-border text-primary" role="status"><span class="visually-hidden">Chargement…</span></div>
    </div>
    <div v-else-if="erreur" class="alert alert-danger">
      {{ erreur }} <RouterLink to="/produits">Retour aux produits</RouterLink>
    </div>

    <template v-else>
      <nav aria-label="Fil d'Ariane" class="mb-3">
        <ol class="breadcrumb small">
          <li class="breadcrumb-item"><RouterLink to="/">Accueil</RouterLink></li>
          <li class="breadcrumb-item">
            <RouterLink :to="{ path: '/produits', query: { categorie: produit.id_categorie } }">
              {{ produit.categorie?.nom || 'Produits' }}
            </RouterLink>
          </li>
          <li class="breadcrumb-item active" aria-current="page">{{ produit.nom }}</li>
        </ol>
      </nav>

      <div class="row g-4 mb-5">
        <div class="col-md-6">
          <img v-if="produit.image" :src="urlImage(produit.image)" class="img-fluid rounded shadow-sm w-100 object-fit-cover" style="max-height: 420px" :alt="produit.nom" />
          <div v-else class="bg-secondary-subtle rounded d-flex align-items-center justify-content-center" style="height: 320px">
            <span class="text-muted">Pas d'image</span>
          </div>
        </div>

        <div class="col-md-6">
          <span class="badge text-bg-light border mb-2">{{ produit.categorie?.nom }}</span>
          <h1 class="h2">{{ produit.nom }}</h1>
          <p class="fs-3 fw-bold text-primary">{{ prix(produit.prix) }}</p>
          <p class="text-muted">{{ produit.description }}</p>
          <p :class="produit.stock > 0 ? 'text-success' : 'text-danger'" class="fw-semibold">
            {{ produit.stock > 0 ? `En stock : ${produit.stock} unité(s)` : 'Rupture de stock' }}
          </p>

          <form v-if="produit.stock > 0" class="row g-2 align-items-start" novalidate @submit.prevent="ajouterAuPanier">
            <div class="col-4 col-sm-3">
              <label for="quantite" class="form-label small">Quantité</label>
              <input
                id="quantite"
                v-model="quantite"
                type="number"
                min="1"
                :max="produit.stock"
                class="form-control"
                :class="{ 'is-invalid': erreurQuantite }"
              />
            </div>
            <div class="col-8 col-sm-9 d-flex align-items-end" style="padding-top: 1.9rem">
              <button type="submit" class="btn btn-primary w-100">Ajouter au panier</button>
            </div>
            <div v-if="erreurQuantite" class="col-12 text-danger small">{{ erreurQuantite }}</div>
          </form>
          <div v-if="messagePanier" class="alert alert-success mt-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
            {{ messagePanier }}
            <RouterLink to="/panier" class="btn btn-sm btn-success">Voir le panier</RouterLink>
          </div>
        </div>
      </div>

      <!-- Avis -->
      <div class="row g-4">
        <div class="col-lg-7">
          <h2 class="h4 mb-3">
            Avis des clients
            <small v-if="moyenne" class="text-warning ms-2">★ {{ moyenne }} / 5</small>
          </h2>
          <p v-if="avis.length === 0" class="text-muted">Aucun avis pour ce produit.</p>
          <div v-for="a in avis" :key="a.id_avis" class="card mb-2">
            <div class="card-body py-2">
              <div class="d-flex flex-wrap justify-content-between gap-2">
                <strong>{{ a.utilisateur?.prenom }} {{ a.utilisateur?.nom?.charAt(0) }}.</strong>
                <small class="text-muted">{{ date(a.date_avis) }}</small>
              </div>
              <div class="text-warning" :aria-label="`Note : ${a.note} sur 5`">{{ etoiles(a.note) }}</div>
              <p v-if="a.commentaire" class="mb-1">{{ a.commentaire }}</p>
              <button v-if="peutSupprimer(a)" type="button" class="btn btn-link btn-sm text-danger p-0" @click="supprimerAvis(a)">
                Supprimer
              </button>
            </div>
          </div>
          <PaginationNav :page="pageAvis" :total-pages="totalPagesAvis" @changer="changerPageAvis" />
        </div>

        <div class="col-lg-5">
          <div class="card">
            <div class="card-body">
              <h3 class="h5">Laisser un avis</h3>
              <p v-if="!auth.estConnecte" class="mb-0">
                <RouterLink :to="{ name: 'connexion', query: { redirect: route.fullPath } }">Connectez-vous</RouterLink>
                pour donner votre avis.
              </p>
              <form v-else novalidate @submit.prevent="publierAvis">
                <div v-if="messageAvis" class="alert alert-danger py-2">{{ messageAvis }}</div>
                <div v-if="succesAvis" class="alert alert-success py-2">{{ succesAvis }}</div>
                <div class="mb-3">
                  <label for="note" class="form-label">Note</label>
                  <select id="note" v-model="formAvis.note" class="form-select" :class="{ 'is-invalid': erreursAvis.note }">
                    <option v-for="n in [5, 4, 3, 2, 1]" :key="n" :value="String(n)">{{ n }} – {{ etoiles(n) }}</option>
                  </select>
                  <div class="invalid-feedback">{{ erreursAvis.note }}</div>
                </div>
                <div class="mb-3">
                  <label for="commentaire" class="form-label">Commentaire (facultatif)</label>
                  <textarea
                    id="commentaire"
                    v-model.trim="formAvis.commentaire"
                    rows="3"
                    class="form-control"
                    :class="{ 'is-invalid': erreursAvis.commentaire }"
                  ></textarea>
                  <div class="form-text">{{ formAvis.commentaire.length }} / 500</div>
                  <div class="invalid-feedback">{{ erreursAvis.commentaire }}</div>
                </div>
                <button type="submit" class="btn btn-dark w-100" :disabled="envoiAvis">Publier l'avis</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
