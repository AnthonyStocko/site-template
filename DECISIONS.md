# Décisions

Journal des choix de conception du site. Chaque entrée donne la date, l'agent, la décision et sa raison ; les entrées sont ajoutées à la suite, jamais réécrites.

## 2026-12-15 · agent chef

- **Décision** : Le gabarit est un dépôt public marqué « modèle » ; chaque site en est une copie (generate).
- **Raison** : Un site neuf part d'une base déjà conforme (pages légales, sitemap, CI), sans frais.

## 2026-12-15 · agent chef

- **Décision** : Hébergement sur GitHub Pages, déployé par GitHub Actions à chaque fusion sur main.
- **Raison** : Offre gratuite permanente, sans serveur à entretenir ; le déploiement suit chaque modification.

## 2026-12-15 · agent chef

- **Décision** : Le socle de CI (.github/workflows et lighthouserc.json) est posé par l'agent chef et protégé contre l'agent développeur.
- **Raison** : La CI arbitre les fusions de l'agent développeur : il ne doit pas pouvoir abaisser les seuils Lighthouse (Performance 90, Accessibilité 95, Bonnes pratiques 90, SEO 95).

## 2026-12-15 · agent chef

- **Décision** : La CI vérifie les liens internes du site construit, pas les liens externes.
- **Raison** : Un site tiers momentanément injoignable ferait échouer la CI sans faute du site.

## 2026-12-15 · agent chef

- **Décision** : L'adresse publique est contrôlée après chaque déploiement réussi et chaque lundi : réponse HTTP 200, Lighthouse aux mêmes seuils, captures mobile et ordinateur.
- **Raison** : Vérifier le site réellement servi, et pas seulement sa construction.
