import { defineStore } from 'pinia';

const CLE = 'panier';

const lirePanier = () => {
  try {
    return JSON.parse(localStorage.getItem(CLE)) || [];
  } catch {
    return [];
  }
};

// Store du panier, sauvegardé dans le localStorage
export const usePanierStore = defineStore('panier', {
  state: () => ({
    articles: lirePanier(), // [{ id_produit, nom, prix, image, stock, quantite }]
  }),

  getters: {
    nombreArticles: (state) => state.articles.reduce((somme, a) => somme + a.quantite, 0),
    total: (state) => state.articles.reduce((somme, a) => somme + Number(a.prix) * a.quantite, 0),
    estVide: (state) => state.articles.length === 0,
  },

  actions: {
    sauvegarder() {
      localStorage.setItem(CLE, JSON.stringify(this.articles));
    },

    ajouter(produit, quantite = 1) {
      const article = this.articles.find((a) => a.id_produit === produit.id_produit);
      if (article) {
        article.quantite = Math.min(article.quantite + quantite, produit.stock);
      } else {
        this.articles.push({
          id_produit: produit.id_produit,
          nom: produit.nom,
          prix: Number(produit.prix),
          image: produit.image,
          stock: produit.stock,
          quantite: Math.min(quantite, produit.stock),
        });
      }
      this.sauvegarder();
    },

    changerQuantite(id_produit, quantite) {
      const article = this.articles.find((a) => a.id_produit === id_produit);
      if (!article) return;
      article.quantite = Math.max(1, Math.min(Number(quantite) || 1, article.stock));
      this.sauvegarder();
    },

    retirer(id_produit) {
      this.articles = this.articles.filter((a) => a.id_produit !== id_produit);
      this.sauvegarder();
    },

    vider() {
      this.articles = [];
      this.sauvegarder();
    },
  },
});
