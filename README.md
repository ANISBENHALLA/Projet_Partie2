# Boutique en ligne — Frontend (Vue.js)

Projet de conception web, **partie 2** : interface utilisateur en Vue.js (Composition API)
qui consomme l'API de la partie 1 (Express, Sequelize, MySQL).

## Prérequis

- Node.js 20 ou plus
- Le backend de la partie 1 démarré (par défaut sur `http://localhost:3000`)

## Installation

```bash
npm install
cp .env.example .env    # puis ajuster VITE_API_URL si besoin
npm run dev             # http://localhost:5173
```

## Structure

```
src/
├── assets/       styles et images
├── components/   composants réutilisables (barre de navigation, cartes…)
├── router/       routes et protection des routes
├── services/     appels à l'API avec axios (un fichier par ressource)
├── stores/       état global avec Pinia
└── views/        pages
```

## Ressources de l'API

| Ressource         | Endpoint                |
|-------------------|-------------------------|
| Authentification  | `/api/auth`             |
| Rôles             | `/api/roles`            |
| Utilisateurs      | `/api/utilisateurs`     |
| Catégories        | `/api/categories`       |
| Produits          | `/api/produits`         |
| Commandes         | `/api/commandes`        |
| Lignes commande   | `/api/lignes-commande`  |
| Avis              | `/api/avis`             |

## Travail en équipe

Chaque membre travaille sur ses propres branches (`prenom-fonctionnalite`),
puis fusionne dans `main` par pull request.
