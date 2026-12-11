<script setup>
import { reactive, ref } from 'vue';
import { useRouter, RouterLink } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import {
  valider, obligatoire, courriel, minLongueur, maxLongueur, telephone, erreursServeur,
} from '@/utils/validation';

const auth = useAuthStore();
const router = useRouter();

const form = reactive({
  prenom: '',
  nom: '',
  email: '',
  telephone: '',
  adresse: '',
  mot_de_passe: '',
  confirmation: '',
});
const erreurs = ref({});
const messageErreur = ref('');
const envoi = ref(false);

const schema = {
  prenom: [obligatoire, maxLongueur(100)],
  nom: [obligatoire, maxLongueur(100)],
  email: [obligatoire, courriel],
  telephone: [telephone],
  adresse: [maxLongueur(255)],
  mot_de_passe: [obligatoire, minLongueur(8)],
  confirmation: [obligatoire, (v, valeurs) => v === valeurs.mot_de_passe || 'Les mots de passe ne correspondent pas'],
};

const sInscrire = async () => {
  messageErreur.value = '';
  erreurs.value = valider(form, schema);
  if (Object.keys(erreurs.value).length) return;

  envoi.value = true;
  try {
    // eslint-disable-next-line no-unused-vars
    const { confirmation, ...infos } = form;
    await auth.inscription(infos);
    router.push('/');
  } catch (e) {
    const { parChamp, message } = erreursServeur(e);
    erreurs.value = parChamp;
    messageErreur.value = message;
  } finally {
    envoi.value = false;
  }
};

const champs = [
  { cle: 'prenom', label: 'Prénom', type: 'text', col: 'col-md-6', auto: 'given-name' },
  { cle: 'nom', label: 'Nom', type: 'text', col: 'col-md-6', auto: 'family-name' },
  { cle: 'email', label: 'Courriel', type: 'email', col: 'col-12', auto: 'email' },
  { cle: 'telephone', label: 'Téléphone (facultatif)', type: 'tel', col: 'col-md-6', auto: 'tel' },
  { cle: 'adresse', label: 'Adresse (facultatif)', type: 'text', col: 'col-md-6', auto: 'street-address' },
  { cle: 'mot_de_passe', label: 'Mot de passe (8 caractères minimum)', type: 'password', col: 'col-md-6', auto: 'new-password' },
  { cle: 'confirmation', label: 'Confirmer le mot de passe', type: 'password', col: 'col-md-6', auto: 'new-password' },
];
</script>

<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-12 col-md-10 col-lg-7">
        <div class="card shadow-sm">
          <div class="card-body p-4">
            <h1 class="h3 mb-4 text-center">Créer un compte</h1>
            <div v-if="messageErreur" class="alert alert-danger">{{ messageErreur }}</div>

            <form novalidate @submit.prevent="sInscrire">
              <div class="row g-3">
                <div v-for="champ in champs" :key="champ.cle" :class="champ.col">
                  <label :for="champ.cle" class="form-label">{{ champ.label }}</label>
                  <input
                    :id="champ.cle"
                    v-model.trim="form[champ.cle]"
                    :type="champ.type"
                    class="form-control"
                    :class="{ 'is-invalid': erreurs[champ.cle] }"
                    :autocomplete="champ.auto"
                  />
                  <div class="invalid-feedback">{{ erreurs[champ.cle] }}</div>
                </div>
              </div>

              <button type="submit" class="btn btn-primary w-100 mt-4" :disabled="envoi">
                <span v-if="envoi" class="spinner-border spinner-border-sm me-2"></span>
                S'inscrire
              </button>
            </form>

            <p class="text-center mt-3 mb-0 small">
              Déjà inscrit ? <RouterLink to="/connexion">Se connecter</RouterLink>
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
