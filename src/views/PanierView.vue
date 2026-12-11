<script setup>
import { ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { commandeService, urlImage } from '@/services';
import { usePanierStore } from '@/stores/panier';
import { useAuthStore } from '@/stores/auth';
import { valider, obligatoire, minLongueur, maxLongueur, erreursServeur } from '@/utils/validation';
import { prix } from '@/utils/format';

const panier = usePanierStore();
const auth = useAuthStore();
const router = useRouter();

const adresse = ref(auth.utilisateur?.adresse || '');
const erreurs = ref({});
const messageErreur = ref('');
const envoi = ref(false);

const commander = async () => {
  messageErreur.value = '';
  erreurs.value = valider(
    { adresse_livraison: adresse.value },
    { adresse_livraison: [obligatoire, minLongueur(5), maxLongueur(255)] }
  );
  if (Object.keys(erreurs.value).length) return;

  envoi.value = true;
  try {
    const { data } = await commandeService.create({
      adresse_livraison: adresse.value,
      lignes: panier.articles.map((a) => ({ id_produit: a.id_produit, quantite: a.quantite })),
    });
    panier.vider();
    router.push({ path: '/commandes', query: { nouvelle: data.id_commande } });
  } catch (e) {
    const { parChamp, message } = erreursServeur(e);
    erreurs.value = parChamp;
    messageErreur.value = message;
  } finally {
    envoi.value = false;
  }
};
</script>

<template>
  <div class="container py-4">
    <h1 class="h2 mb-4">Mon panier</h1>

    <div v-if="panier.estVide" class="text-center py-5">
      <p class="text-muted">Votre panier est vide.</p>
      <RouterLink to="/produits" class="btn btn-primary">Voir les produits</RouterLink>
    </div>

    <div v-else class="row g-4">
      <!-- Articles -->
      <div class="col-lg-8">
        <div v-for="a in panier.articles" :key="a.id_produit" class="card mb-2">
          <div class="card-body">
            <div class="row g-2 align-items-center">
              <div class="col-3 col-sm-2">
                <img v-if="a.image" :src="urlImage(a.image)" class="img-fluid rounded object-fit-cover" style="aspect-ratio: 1" :alt="a.nom" />
                <div v-else class="bg-secondary-subtle rounded" style="aspect-ratio: 1"></div>
              </div>
              <div class="col-9 col-sm-4">
                <RouterLink :to="`/produits/${a.id_produit}`" class="fw-semibold text-decoration-none">{{ a.nom }}</RouterLink>
                <div class="small text-muted">{{ prix(a.prix) }} / unité</div>
              </div>
              <div class="col-5 col-sm-2">
                <label :for="`qte-${a.id_produit}`" class="visually-hidden">Quantité</label>
                <input
                  :id="`qte-${a.id_produit}`"
                  type="number"
                  min="1"
                  :max="a.stock"
                  class="form-control form-control-sm"
                  :value="a.quantite"
                  @change="panier.changerQuantite(a.id_produit, $event.target.value)"
                />
              </div>
              <div class="col-4 col-sm-2 text-end fw-semibold">{{ prix(a.prix * a.quantite) }}</div>
              <div class="col-3 col-sm-2 text-end">
                <button type="button" class="btn btn-sm btn-outline-danger" :aria-label="`Retirer ${a.nom}`" @click="panier.retirer(a.id_produit)">
                  Retirer
                </button>
              </div>
            </div>
          </div>
        </div>
        <button type="button" class="btn btn-link text-danger px-0" @click="panier.vider()">Vider le panier</button>
      </div>

      <!-- Résumé et commande -->
      <div class="col-lg-4">
        <div class="card shadow-sm">
          <div class="card-body">
            <h2 class="h5">Résumé</h2>
            <div class="d-flex justify-content-between mb-1">
              <span>Articles</span><span>{{ panier.nombreArticles }}</span>
            </div>
            <div class="d-flex justify-content-between fs-5 fw-bold border-top pt-2 mb-3">
              <span>Total</span><span>{{ prix(panier.total) }}</span>
            </div>

            <template v-if="auth.estConnecte">
              <div v-if="messageErreur" class="alert alert-danger py-2">{{ messageErreur }}</div>
              <form novalidate @submit.prevent="commander">
                <label for="adresse" class="form-label">Adresse de livraison</label>
                <textarea
                  id="adresse"
                  v-model.trim="adresse"
                  rows="2"
                  class="form-control"
                  :class="{ 'is-invalid': erreurs.adresse_livraison }"
                ></textarea>
                <div class="invalid-feedback">{{ erreurs.adresse_livraison }}</div>
                <button type="submit" class="btn btn-primary w-100 mt-3" :disabled="envoi">
                  <span v-if="envoi" class="spinner-border spinner-border-sm me-2"></span>
                  Passer la commande
                </button>
              </form>
            </template>
            <RouterLink v-else :to="{ name: 'connexion', query: { redirect: '/panier' } }" class="btn btn-primary w-100">
              Se connecter pour commander
            </RouterLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
