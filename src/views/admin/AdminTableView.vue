<script setup>
import { ref, computed, watch } from 'vue';
import { urlImage } from '@/services';
import { valider, erreursServeur } from '@/utils/validation';
import { tables } from './tables';
import PaginationNav from '@/components/PaginationNav.vue';

// Page d'administration générique : la table vient de l'URL (/admin/produits, /admin/roles, ...)
const props = defineProps({
  table: { type: String, required: true },
});

const config = computed(() => tables[props.table]);

// --- Liste ---
const lignes = ref([]);
const page = ref(1);
const totalPages = ref(1);
const total = ref(0);
const chargement = ref(true);
const erreur = ref('');
const succes = ref('');

// Lit une valeur imbriquée : valeur(produit, 'categorie.nom')
const valeur = (objet, cle) => cle.split('.').reduce((o, k) => (o == null ? o : o[k]), objet);

const afficher = (ligne, col) => {
  const v = valeur(ligne, col.cle);
  if (v === null || v === undefined || v === '') return '—';
  return col.format ? col.format(v) : v;
};

const charger = async () => {
  chargement.value = true;
  erreur.value = '';
  try {
    const { data } = await config.value.service.getAll(page.value, 10);
    lignes.value = data.data;
    totalPages.value = data.totalPages;
    total.value = data.total;
  } catch (e) {
    erreur.value = erreursServeur(e).message;
  } finally {
    chargement.value = false;
  }
};

const changerPage = (p) => {
  page.value = p;
  charger();
};

// --- Listes déroulantes (catégories, rôles, produits, ...) ---
const options = ref({});

const chargerOptions = async () => {
  options.value = {};
  for (const champ of config.value.champs) {
    if (champ.choix) {
      options.value[champ.cle] = champ.choix;
    } else if (champ.options) {
      try {
        const { data } = await champ.options.service.getAll(1, 100);
        options.value[champ.cle] = data.data.map((o) => ({
          valeur: o[champ.options.valeur],
          texte: champ.options.texte(o),
        }));
      } catch {
        options.value[champ.cle] = [];
      }
    }
  }
};

// --- Formulaire ---
const formulaireVisible = ref(false);
const enModification = ref(null); // id de la ligne modifiée, ou null pour un ajout
const form = ref({});
const fichiers = ref({}); // nouvelles images choisies
const erreurs = ref({});
const messageErreur = ref('');
const envoi = ref(false);
const cleFormulaire = ref(0); // pour réinitialiser les champs fichier

const champsVisibles = computed(() =>
  config.value.champs.filter((c) => !(enModification.value && c.modification === false))
);

const ouvrirAjout = () => {
  enModification.value = null;
  form.value = Object.fromEntries(config.value.champs.map((c) => [c.cle, '']));
  ouvrir();
};

const ouvrirModification = (ligne) => {
  enModification.value = ligne[config.value.id];
  form.value = Object.fromEntries(
    config.value.champs.map((c) => [c.cle, ligne[c.cle] ?? ''])
  );
  ouvrir();
};

const ouvrir = () => {
  fichiers.value = {};
  erreurs.value = {};
  messageErreur.value = '';
  succes.value = '';
  cleFormulaire.value++;
  formulaireVisible.value = true;
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const fermer = () => {
  formulaireVisible.value = false;
};

const choisirFichier = (cle, e) => {
  fichiers.value[cle] = e.target.files[0] || null;
};

const enregistrer = async () => {
  messageErreur.value = '';
  // Validation côté client (les champs fichier sont validés avec le fichier choisi)
  const valeurs = { ...form.value, ...fichiers.value };
  const schema = Object.fromEntries(champsVisibles.value.map((c) => [c.cle, c.regles || []]));
  erreurs.value = valider(valeurs, schema);
  if (Object.keys(erreurs.value).length) return;

  // Données envoyées : seulement les champs du formulaire ; image = nouveau fichier ou chemin actuel
  const donnees = {};
  for (const champ of champsVisibles.value) {
    if (champ.type === 'file') {
      donnees[champ.cle] = fichiers.value[champ.cle] || form.value[champ.cle] || undefined;
    } else {
      donnees[champ.cle] = form.value[champ.cle];
    }
  }

  envoi.value = true;
  try {
    if (enModification.value) {
      await config.value.service.update(enModification.value, donnees);
      succes.value = 'Modification enregistrée.';
    } else {
      await config.value.service.create(donnees);
      succes.value = 'Ajout réussi.';
    }
    formulaireVisible.value = false;
    await charger();
  } catch (e) {
    const { parChamp, message } = erreursServeur(e);
    erreurs.value = parChamp;
    messageErreur.value = message;
  } finally {
    envoi.value = false;
  }
};

const supprimer = async (ligne) => {
  if (!confirm('Voulez-vous vraiment supprimer cet élément ?')) return;
  succes.value = '';
  erreur.value = '';
  try {
    await config.value.service.remove(ligne[config.value.id]);
    succes.value = 'Suppression réussie.';
    if (lignes.value.length === 1 && page.value > 1) page.value--;
    await charger();
  } catch (e) {
    erreur.value = erreursServeur(e).message;
  }
};

// Quand on passe d'une table à l'autre dans le menu, on recharge tout
watch(
  () => props.table,
  () => {
    page.value = 1;
    formulaireVisible.value = false;
    succes.value = '';
    charger();
    chargerOptions();
  },
  { immediate: true }
);
</script>

<template>
  <div class="container py-4">
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <div>
        <p class="text-uppercase text-muted small mb-0">Administration</p>
        <h1 class="h2 mb-0">{{ config.titre }} <small class="text-muted fs-6">({{ total }})</small></h1>
      </div>
      <button v-if="config.ajout !== false && !formulaireVisible" type="button" class="btn btn-primary" @click="ouvrirAjout">
        + {{ config.nouveau }}
      </button>
    </div>

    <div v-if="succes" class="alert alert-success">{{ succes }}</div>
    <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

    <!-- Formulaire d'ajout / de modification -->
    <div v-if="formulaireVisible" class="card shadow-sm mb-4">
      <div class="card-body">
        <h2 class="h5 mb-3">{{ enModification ? `Modifier (n° ${enModification})` : config.nouveau }}</h2>
        <div v-if="messageErreur" class="alert alert-danger py-2">{{ messageErreur }}</div>

        <form :key="cleFormulaire" novalidate @submit.prevent="enregistrer">
          <div class="row g-3">
            <div v-for="champ in champsVisibles" :key="champ.cle" :class="champ.type === 'textarea' ? 'col-12' : 'col-md-6'">
              <label :for="`champ-${champ.cle}`" class="form-label">{{ champ.label }}</label>

              <select
                v-if="champ.type === 'select'"
                :id="`champ-${champ.cle}`"
                v-model="form[champ.cle]"
                class="form-select"
                :class="{ 'is-invalid': erreurs[champ.cle] }"
              >
                <option value="">— Choisir —</option>
                <option v-for="o in options[champ.cle] || []" :key="o.valeur" :value="o.valeur">{{ o.texte }}</option>
              </select>

              <textarea
                v-else-if="champ.type === 'textarea'"
                :id="`champ-${champ.cle}`"
                v-model.trim="form[champ.cle]"
                rows="3"
                class="form-control"
                :class="{ 'is-invalid': erreurs[champ.cle] }"
              ></textarea>

              <template v-else-if="champ.type === 'file'">
                <div class="d-flex align-items-center gap-2">
                  <img v-if="form[champ.cle] && !fichiers[champ.cle]" :src="urlImage(form[champ.cle])" alt="Image actuelle" class="rounded object-fit-cover" width="48" height="48" />
                  <input
                    :id="`champ-${champ.cle}`"
                    type="file"
                    accept="image/*"
                    class="form-control"
                    :class="{ 'is-invalid': erreurs[champ.cle] }"
                    @change="choisirFichier(champ.cle, $event)"
                  />
                </div>
                <div class="form-text">JPG, PNG ou WEBP, 2 Mo maximum.</div>
              </template>

              <input
                v-else
                :id="`champ-${champ.cle}`"
                v-model.trim="form[champ.cle]"
                :type="champ.type || 'text'"
                :step="champ.step"
                class="form-control"
                :class="{ 'is-invalid': erreurs[champ.cle] }"
              />

              <div v-if="erreurs[champ.cle]" class="invalid-feedback d-block">{{ erreurs[champ.cle] }}</div>
            </div>
          </div>

          <div class="d-flex flex-wrap gap-2 mt-4">
            <button type="submit" class="btn btn-success" :disabled="envoi">
              <span v-if="envoi" class="spinner-border spinner-border-sm me-2"></span>
              Enregistrer
            </button>
            <button type="button" class="btn btn-outline-secondary" @click="fermer">Annuler</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Tableau -->
    <div v-if="chargement" class="text-center py-5">
      <div class="spinner-border text-primary" role="status"><span class="visually-hidden">Chargement…</span></div>
    </div>
    <template v-else>
      <div class="table-responsive bg-white border rounded mb-3">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-light">
            <tr>
              <th v-for="col in config.colonnes" :key="col.cle" :class="{ 'd-none d-md-table-cell': col.cache }">{{ col.label }}</th>
              <th class="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="lignes.length === 0">
              <td :colspan="config.colonnes.length + 1" class="text-center text-muted py-4">Aucune donnée.</td>
            </tr>
            <tr v-for="ligne in lignes" :key="ligne[config.id]">
              <td v-for="col in config.colonnes" :key="col.cle" :class="{ 'd-none d-md-table-cell': col.cache }">
                <template v-if="col.type === 'image'">
                  <img v-if="valeur(ligne, col.cle)" :src="urlImage(valeur(ligne, col.cle))" :alt="ligne.nom || ''" class="rounded object-fit-cover" width="44" height="44" />
                  <span v-else class="text-muted">—</span>
                </template>
                <span v-else-if="col.type === 'badge'" class="badge text-bg-secondary">{{ afficher(ligne, col) }}</span>
                <span v-else class="text-truncate d-inline-block" style="max-width: 220px">{{ afficher(ligne, col) }}</span>
              </td>
              <td class="text-end text-nowrap">
                <button type="button" class="btn btn-sm btn-outline-primary me-1" @click="ouvrirModification(ligne)">Modifier</button>
                <button type="button" class="btn btn-sm btn-outline-danger" @click="supprimer(ligne)">Supprimer</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <PaginationNav :page="page" :total-pages="totalPages" @changer="changerPage" />
    </template>
  </div>
</template>
