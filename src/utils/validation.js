// Règles de validation des formulaires.
// Chaque règle reçoit la valeur et retourne true si elle est valide, sinon le message d'erreur.

const estVide = (v) => v === null || v === undefined || String(v).trim() === '';

export const obligatoire = (v) => !estVide(v) || 'Ce champ est obligatoire';

export const courriel = (v) =>
  estVide(v) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Le courriel est invalide';

export const minLongueur = (n) => (v) =>
  estVide(v) || String(v).length >= n || `Au moins ${n} caractères`;

export const maxLongueur = (n) => (v) =>
  estVide(v) || String(v).length <= n || `${n} caractères au maximum`;

export const nombrePositif = (v) =>
  estVide(v) || (!isNaN(v) && Number(v) >= 0) || 'Doit être un nombre positif';

export const entier = (v) => estVide(v) || Number.isInteger(Number(v)) || 'Doit être un nombre entier';

export const entre = (min, max) => (v) =>
  estVide(v) || (Number(v) >= min && Number(v) <= max) || `Doit être entre ${min} et ${max}`;

export const telephone = (v) =>
  estVide(v) || /^[0-9 ()+-]{7,20}$/.test(v) || 'Le numéro de téléphone est invalide';

// (une chaîne = image déjà enregistrée, rien à vérifier)
export const image = (fichier) =>
  !fichier ||
  typeof fichier === 'string' ||
  (fichier.type?.startsWith('image/') && fichier.size <= 2 * 1024 * 1024) ||
  'Choisissez une image de 2 Mo maximum';

// Valide un objet de valeurs selon un schéma { champ: [regle1, regle2] }.
// Retourne un objet { champ: 'message' } (vide si tout est valide).
export const valider = (valeurs, schema) => {
  const erreurs = {};
  for (const [champ, regles] of Object.entries(schema)) {
    for (const regle of regles) {
      const resultat = regle(valeurs[champ], valeurs);
      if (resultat !== true) {
        erreurs[champ] = resultat;
        break;
      }
    }
  }
  return erreurs;
};

// Récupère les erreurs renvoyées par le backend (express-validator ou message simple)
export const erreursServeur = (e) => {
  const data = e?.response?.data;
  const parChamp = {};
  if (Array.isArray(data?.erreurs)) {
    data.erreurs.forEach((err) => {
      parChamp[err.path] = err.msg;
    });
  }
  const message =
    data?.message ||
    (Array.isArray(data?.erreurs) ? 'Veuillez corriger les erreurs du formulaire.' : null) ||
    (e?.response ? 'Une erreur est survenue.' : 'Impossible de joindre le serveur.');
  return { parChamp, message };
};
