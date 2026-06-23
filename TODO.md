# TODO - Correction affichage page ProduitsProducteur (producteur)

- [ ] Analyser la cause de l’erreur d’affichage (erreur React / routage / chargement API).
- [ ] Corriger `dashboard/src/pages/producteur/ProduitsProducteur.jsx`:
  - [ ] Supprimer le code invalide (ex: `as` qui casse le build).
  - [ ] Réparer la logique `loadData()` (il ne doit pas `setProduits([])` à la fin).
  - [ ] S’assurer que l’URL API / structure de réponse correspond au backend.
- [ ] Vérifier le rendu sur la route `/producteur/produits`.
- [ ] Vérifier si d’autres pages producteur ont le même pattern d’erreur.

