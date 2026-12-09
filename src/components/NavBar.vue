<script setup>
import { RouterLink } from 'vue-router';
</script>

<template>
  <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
    <div class="container">
      <RouterLink class="navbar-brand fw-bold" to="/">Boutique en ligne</RouterLink>

      <!-- Bouton du menu sur mobile -->
      <button
        class="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#menuPrincipal"
        aria-controls="menuPrincipal"
        aria-expanded="false"
        aria-label="Ouvrir le menu"
      >
        <span class="navbar-toggler-icon"></span>
      </button>

      <div id="menuPrincipal" class="collapse navbar-collapse">
        <ul class="navbar-nav me-auto">
          <li class="nav-item">
            <RouterLink class="nav-link" to="/">Accueil</RouterLink>
          </li>
          <li class="nav-item">
            <RouterLink class="nav-link" to="/produits">Produits</RouterLink>
          </li>
          <li class="nav-item">
            <RouterLink class="nav-link" to="/categories">Catégories</RouterLink>
          </li>
          <li class="nav-item">
            <RouterLink class="nav-link" to="/commandes">Mes commandes</RouterLink>
          </li>
          <li class="nav-item dropdown">
            <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
              Administration
            </a>
            <ul class="dropdown-menu">
              <li><RouterLink class="dropdown-item" to="/admin/produits">Produits</RouterLink></li>
              <li><RouterLink class="dropdown-item" to="/admin/categories">Catégories</RouterLink></li>
              <li><RouterLink class="dropdown-item" to="/admin/commandes">Commandes</RouterLink></li>
              <li><RouterLink class="dropdown-item" to="/admin/lignes-commande">Lignes de commande</RouterLink></li>
              <li><RouterLink class="dropdown-item" to="/admin/avis">Avis</RouterLink></li>
              <li><RouterLink class="dropdown-item" to="/admin/utilisateurs">Utilisateurs</RouterLink></li>
              <li><RouterLink class="dropdown-item" to="/admin/roles">Rôles</RouterLink></li>
            </ul>
          </li>
        </ul>
        <div class="d-flex gap-2">
          <RouterLink class="btn btn-outline-light" to="/connexion">Connexion</RouterLink>
          <RouterLink class="btn btn-primary" to="/inscription">Inscription</RouterLink>
        </div>
      </div>
    </div>
  </nav>
</template>
