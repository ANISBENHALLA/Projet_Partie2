<script setup>
import { reactive, ref } from 'vue';
import { useRoute, useRouter, RouterLink } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { valider, obligatoire, courriel, erreursServeur } from '@/utils/validation';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const form = reactive({ email: '', mot_de_passe: '' });
const erreurs = ref({});
const messageErreur = ref('');
const envoi = ref(false);

const schema = {
  email: [obligatoire, courriel],
  mot_de_passe: [obligatoire],
};

const seConnecter = async () => {
  messageErreur.value = '';
  erreurs.value = valider(form, schema);
  if (Object.keys(erreurs.value).length) return;

  envoi.value = true;
  try {
    await auth.connexion(form.email, form.mot_de_passe);
    // Retour à la page demandée avant la connexion, sinon accueil
    router.push(route.query.redirect || '/');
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
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-12 col-sm-10 col-md-7 col-lg-5">
        <div class="card shadow-sm">
          <div class="card-body p-4">
            <h1 class="h3 mb-4 text-center">Connexion</h1>

            <div v-if="route.query.expire" class="alert alert-warning">Votre session a expiré, reconnectez-vous.</div>
            <div v-else-if="route.query.redirect" class="alert alert-info">Connectez-vous pour accéder à cette page.</div>
            <div v-if="messageErreur" class="alert alert-danger">{{ messageErreur }}</div>

            <form novalidate @submit.prevent="seConnecter">
              <div class="mb-3">
                <label for="email" class="form-label">Courriel</label>
                <input
                  id="email"
                  v-model.trim="form.email"
                  type="email"
                  class="form-control"
                  :class="{ 'is-invalid': erreurs.email }"
                  autocomplete="email"
                />
                <div class="invalid-feedback">{{ erreurs.email }}</div>
              </div>

              <div class="mb-3">
                <label for="motDePasse" class="form-label">Mot de passe</label>
                <input
                  id="motDePasse"
                  v-model="form.mot_de_passe"
                  type="password"
                  class="form-control"
                  :class="{ 'is-invalid': erreurs.mot_de_passe }"
                  autocomplete="current-password"
                />
                <div class="invalid-feedback">{{ erreurs.mot_de_passe }}</div>
              </div>

              <button type="submit" class="btn btn-primary w-100" :disabled="envoi">
                <span v-if="envoi" class="spinner-border spinner-border-sm me-2"></span>
                Se connecter
              </button>
            </form>

            <p class="text-center mt-3 mb-0 small">
              Pas encore de compte ?
              <RouterLink to="/inscription">Créer un compte</RouterLink>
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
