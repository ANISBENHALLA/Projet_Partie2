// Formats d'affichage (français canadien)
const formatPrix = new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' });

export const prix = (valeur) => formatPrix.format(Number(valeur) || 0);

export const date = (valeur) =>
  valeur ? new Date(valeur).toLocaleDateString('fr-CA', { year: 'numeric', month: 'long', day: 'numeric' }) : '';
