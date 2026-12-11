// Configuration des pages d'administration : une entrée par table de la base.
// - colonnes : ce qui est affiché dans le tableau (cache: true = caché sur mobile)
// - champs   : le formulaire d'ajout / de modification, avec ses règles de validation
//   (creation: true = seulement à l'ajout ; modification: false = caché à la modification)
import {
  roleService, utilisateurService, categorieService, produitService,
  commandeService, ligneCommandeService, avisService,
} from '@/services';
import {
  obligatoire, courriel, minLongueur, maxLongueur, nombrePositif, entier, entre, telephone, image,
} from '@/utils/validation';
import { prix, date } from '@/utils/format';

export const STATUTS = ['en attente', 'payée', 'expédiée', 'livrée', 'annulée'];

export const tables = {
  produits: {
    titre: 'Produits',
    nouveau: 'Ajouter un produit',
    service: produitService,
    id: 'id_produit',
    colonnes: [
      { cle: 'image', label: 'Image', type: 'image' },
      { cle: 'nom', label: 'Nom' },
      { cle: 'categorie.nom', label: 'Catégorie', cache: true },
      { cle: 'prix', label: 'Prix', format: prix },
      { cle: 'stock', label: 'Stock' },
    ],
    champs: [
      { cle: 'nom', label: 'Nom', regles: [obligatoire, maxLongueur(150)] },
      { cle: 'id_categorie', label: 'Catégorie', type: 'select', regles: [obligatoire],
        options: { service: categorieService, valeur: 'id_categorie', texte: (c) => c.nom } },
      { cle: 'prix', label: 'Prix ($)', type: 'number', step: '0.01', regles: [obligatoire, nombrePositif] },
      { cle: 'stock', label: 'Stock', type: 'number', regles: [obligatoire, entier, nombrePositif] },
      { cle: 'description', label: 'Description', type: 'textarea', regles: [maxLongueur(1000)] },
      { cle: 'image', label: 'Image', type: 'file', regles: [image] },
    ],
  },

  categories: {
    titre: 'Catégories',
    nouveau: 'Ajouter une catégorie',
    service: categorieService,
    id: 'id_categorie',
    colonnes: [
      { cle: 'image', label: 'Image', type: 'image' },
      { cle: 'nom', label: 'Nom' },
      { cle: 'description', label: 'Description', cache: true },
    ],
    champs: [
      { cle: 'nom', label: 'Nom', regles: [obligatoire, maxLongueur(100)] },
      { cle: 'description', label: 'Description', type: 'textarea', regles: [maxLongueur(500)] },
      { cle: 'image', label: 'Image', type: 'file', regles: [image] },
    ],
  },

  commandes: {
    titre: 'Commandes',
    service: commandeService,
    id: 'id_commande',
    // Les commandes sont créées par les clients depuis le panier
    ajout: false,
    colonnes: [
      { cle: 'id_commande', label: 'N°' },
      { cle: 'date_commande', label: 'Date', format: date, cache: true },
      { cle: 'utilisateur.email', label: 'Client', cache: true },
      { cle: 'statut', label: 'Statut', type: 'badge' },
      { cle: 'total', label: 'Total', format: prix },
    ],
    champs: [
      { cle: 'statut', label: 'Statut', type: 'select', regles: [obligatoire],
        choix: STATUTS.map((s) => ({ valeur: s, texte: s })) },
      { cle: 'adresse_livraison', label: 'Adresse de livraison', type: 'textarea',
        regles: [obligatoire, minLongueur(5), maxLongueur(255)] },
    ],
  },

  'lignes-commande': {
    titre: 'Lignes de commande',
    nouveau: 'Ajouter une ligne',
    service: ligneCommandeService,
    id: 'id_ligne_commande',
    colonnes: [
      { cle: 'id_ligne_commande', label: 'N°', cache: true },
      { cle: 'id_commande', label: 'Commande' },
      { cle: 'produit.nom', label: 'Produit' },
      { cle: 'quantite', label: 'Qté' },
      { cle: 'prix_unitaire', label: 'Prix unit.', format: prix, cache: true },
    ],
    champs: [
      { cle: 'id_commande', label: 'Commande', type: 'select', regles: [obligatoire], modification: false,
        options: { service: commandeService, valeur: 'id_commande',
          texte: (c) => `N° ${c.id_commande} – ${c.utilisateur?.email || ''}` } },
      { cle: 'id_produit', label: 'Produit', type: 'select', regles: [obligatoire], modification: false,
        options: { service: produitService, valeur: 'id_produit', texte: (p) => `${p.nom} (stock : ${p.stock})` } },
      { cle: 'quantite', label: 'Quantité', type: 'number', regles: [obligatoire, entier, entre(1, 9999)] },
    ],
  },

  avis: {
    titre: 'Avis',
    nouveau: 'Ajouter un avis',
    service: avisService,
    id: 'id_avis',
    colonnes: [
      { cle: 'produit.nom', label: 'Produit' },
      { cle: 'utilisateur.prenom', label: 'Client', cache: true },
      { cle: 'note', label: 'Note', format: (n) => `${n} / 5` },
      { cle: 'commentaire', label: 'Commentaire', cache: true },
      { cle: 'date_avis', label: 'Date', format: date, cache: true },
    ],
    champs: [
      { cle: 'id_produit', label: 'Produit', type: 'select', regles: [obligatoire], modification: false,
        options: { service: produitService, valeur: 'id_produit', texte: (p) => p.nom } },
      { cle: 'note', label: 'Note', type: 'select', regles: [obligatoire, entre(1, 5)],
        choix: [5, 4, 3, 2, 1].map((n) => ({ valeur: n, texte: `${n} / 5` })) },
      { cle: 'commentaire', label: 'Commentaire', type: 'textarea', regles: [maxLongueur(500)] },
    ],
  },

  utilisateurs: {
    titre: 'Utilisateurs',
    nouveau: 'Ajouter un utilisateur',
    service: utilisateurService,
    id: 'id_utilisateur',
    colonnes: [
      { cle: 'photo', label: 'Photo', type: 'image' },
      { cle: 'prenom', label: 'Prénom' },
      { cle: 'nom', label: 'Nom' },
      { cle: 'email', label: 'Courriel', cache: true },
      { cle: 'role.nom', label: 'Rôle', type: 'badge' },
    ],
    champs: [
      { cle: 'prenom', label: 'Prénom', regles: [obligatoire, maxLongueur(100)] },
      { cle: 'nom', label: 'Nom', regles: [obligatoire, maxLongueur(100)] },
      { cle: 'email', label: 'Courriel', type: 'email', regles: [obligatoire, courriel] },
      { cle: 'mot_de_passe', label: 'Mot de passe (8 caractères min.)', type: 'password', modification: false,
        regles: [obligatoire, minLongueur(8)] },
      { cle: 'telephone', label: 'Téléphone', type: 'tel', regles: [telephone] },
      { cle: 'adresse', label: 'Adresse', regles: [maxLongueur(255)] },
      { cle: 'id_role', label: 'Rôle', type: 'select', regles: [obligatoire],
        options: { service: roleService, valeur: 'id_role', texte: (r) => r.nom } },
      { cle: 'photo', label: 'Photo', type: 'file', regles: [image] },
    ],
  },

  roles: {
    titre: 'Rôles',
    nouveau: 'Ajouter un rôle',
    service: roleService,
    id: 'id_role',
    colonnes: [
      { cle: 'id_role', label: 'N°' },
      { cle: 'nom', label: 'Nom', type: 'badge' },
      { cle: 'description', label: 'Description', cache: true },
    ],
    champs: [
      { cle: 'nom', label: 'Nom', regles: [obligatoire, maxLongueur(50)] },
      { cle: 'description', label: 'Description', regles: [maxLongueur(255)] },
    ],
  },
};
