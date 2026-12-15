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

## 2026-12-15 · agent développeur

- **Décision** : Site construit avec Astro 7.5.1 (dernière version stable au 15 décembre 2026), sortie statique dans dist/, package-lock.json versionné ; Node 22 (≥ 22.23.4, minimum d'Astro 7), indiqué dans .nvmrc et engines.
- **Raison** : Astro produit un site statique sans JavaScript côté navigateur, rapide et gratuit à héberger sur GitHub Pages ; le fichier de verrouillage rend npm ci reproductible en CI.

## 2026-12-15 · agent développeur

- **Décision** : Les exemples neutres sont dans exemple/ (exemple/CHARTE.md, exemple/textes/accueil.md et une section) et non à la racine ; la construction lit CHARTE.md et textes/ à la racine s'ils existent, sinon l'exemple.
- **Raison** : L'agent chef (sites.py, étape communication) considère qu'un site qui contient déjà CHARTE.md et textes/*.md a reçu ses textes : un exemple à la racine, copié dans chaque site, l'empêcherait de demander la charte et les textes à l'agent communication.

## 2026-12-15 · agent développeur

- **Décision** : Front matter des textes : titre et description obligatoires, ordre (100 par défaut), page (faux par défaut : section de l'accueil ; vrai : page /<fichier>/ dans la navigation) ; accueil.md obligatoire, avec nom, contact et contact_libelle facultatifs ; les adresses des pages fixes sont réservées.
- **Raison** : Un seul format couvre « une page ou une section par fichier » ; une erreur de texte arrête la construction avec un message clair plutôt qu'une page vide en ligne.

## 2026-12-15 · agent développeur

- **Décision** : Les déclarations « --nom: valeur; » de CHARTE.md sont lues à la construction, filtrées (couleurs, nombres, noms de police, fonctions de couleur et de calcul ; url() et tout caractère d'échappement refusés) et placées dans une règle :root:root qui remplace les valeurs par défaut de src/styles/global.css, seul fichier de styles.
- **Raison** : Une charte mise à jour par l'agent communication change le site sans toucher au code ; son contenu est une donnée, qui ne doit pas pouvoir charger une ressource tierce ni sortir de la règle CSS.

## 2026-12-15 · agent développeur

- **Décision** : Les liens et images internes écrits dans les textes (« /captures/a.jpg ») reçoivent la base de publication par une extension du moteur Markdown Sätteri d'Astro 7 ; ailleurs, tout lien interne passe par lien() (import.meta.env.BASE_URL).
- **Raison** : Sur GitHub Pages, un site de projet est servi sous /<dépôt>/ : un chemin depuis la racine casserait, et la CI (base « / ») ne le verrait pas.

## 2026-12-15 · agent développeur

- **Décision** : Les tests (node --test, intégré à Node, sans dépendance) sont lancés à la fin de npm run build : fonctions de base, charte, textes, et contrôles du site construit (lang, titres, repères, base des liens, aucune ressource tierce, alt, 404 sans noindex, robots.txt, sitemap.xml, pages légales).
- **Raison** : Le socle de CI ne lance que npm run build : c'est la seule façon de faire tourner ces tests à chaque pull request, sans modifier le socle protégé ; les tests du site construit s'exécutent avec les mêmes SITE_URL et BASE_PATH que le déploiement.

## 2026-12-15 · agent développeur

- **Décision** : Sans SITE_URL (CI, poste local), le site est construit pour http://localhost:4321 : seuls sitemap.xml et robots.txt mentionnent cette origine ; l'adresse canonique n'est écrite que si SITE_URL est donnée.
- **Raison** : @astrojs/sitemap n'écrit rien sans site ; une canonique vers une autre origine que celle servie par Lighthouse CI pénaliserait le SEO.

## 2026-12-15 · agent développeur

- **Décision** : sitemap.xml est une copie de sitemap-index.xml écrit par @astrojs/sitemap (avec sitemap-0.xml) ; robots.txt l'ouvre à tous les robots et cite son adresse complète. La page 404 est exclue du plan du site.
- **Raison** : Adresse attendue par la demande et l'agent chef ; @astrojs/sitemap ne sait écrire qu'un index nommé <base>-index.xml. Sur un site de projet github.io/<dépôt>/, les moteurs ne lisent que le robots.txt de la racine du domaine : le plan du site est donc aussi déclaré dans chaque page (link rel="sitemap").

## 2026-12-15 · agent développeur

- **Décision** : Page 404 sans noindex et sans adresse canonique ; ses liens et ressources sont absolus sous la base.
- **Raison** : Lighthouse SEO la contrôle comme les autres pages ; GitHub Pages la sert à toute adresse inconnue, quelle que soit sa profondeur.

## 2026-12-15 · agent développeur

- **Décision** : Police Atkinson Hyperlegible (SIL OFL 1.1) par @fontsource, auto-hébergée, sous-ensemble latin (français compris : accents, œ, guillemets, €), graisses 400 et 700 préchargées, italique chargée seulement si utilisée.
- **Raison** : Police libre conçue pour la lisibilité ; le préchargement supprime le décalage de mise en page à l'échange de police (CLS mesuré à 0,15 sans lui, sous le seuil de performance).

## 2026-12-15 · agent développeur

- **Décision** : Icônes SVG originales, en ligne et masquées aux lecteurs d'écran (courriel, lien externe), et icône du site originale (public/favicon.svg).
- **Raison** : Aucune ressource tierce ni licence à suivre ; sans icône déclarée, le navigateur demande /favicon.ico et l'erreur 404 en console fait baisser Bonnes pratiques.

## 2026-12-15 · agent développeur

- **Décision** : Aucun JavaScript côté navigateur : navigation en liste qui passe à la ligne sur mobile, sans menu déroulant ; une seule palette claire, sans mode sombre.
- **Raison** : Moins de code, rien à charger ni à rendre accessible au clavier ; une palette unique garde des contrastes vérifiés, une charte peut ajouter un mode sombre.

## 2026-12-15 · agent développeur

- **Décision** : Contact par un seul lien du pied de page (champ contact d'accueil.md, mailto: ou https:// vérifié par le schéma), jamais de formulaire.
- **Raison** : Pas de serveur ni de donnée collectée : la confidentialité reste « aucune donnée ».

## 2026-12-15 · agent développeur

- **Décision** : Mentions légales : éditeur personne physique à titre non professionnel (art. 6-III-2 LCEN), sans nom ni adresse ; hébergeur GitHub, Inc. avec adresse, téléphone et lien de contact. Confidentialité : aucun cookie, aucun traceur, aucune donnée collectée, et mention des journaux techniques que GitHub peut tenir.
- **Raison** : Obligations de la LCEN pour l'hébergeur ; information exacte du visiteur, l'hébergeur restant responsable de ses propres journaux.

## 2026-12-15 · agent développeur

- **Décision** : Pas d'optimisation d'images à la construction (service d'images noop d'Astro) : les visuels sont servis depuis public/ ; JPEG qualité 80 conseillé pour les captures.
- **Raison** : Évite la dépendance native sharp et garde la construction simple ; les captures Playwright sont des PNG ou JPEG déjà prêts.

## 2026-12-15 · agent développeur

- **Décision** : Script npm « captures » absent du gabarit, documenté dans le README (Playwright, vers public/captures/, seulement pour une application accessible sans secret, sans bloquer la CI si elle est injoignable).
- **Raison** : La plupart des sites n'en ont pas besoin ; la CI le lance seulement s'il existe (npm run captures --if-present).

## 2026-12-15 · agent développeur

- **Décision** : Télémétrie d'Astro coupée dans astro.config.mjs (ASTRO_TELEMETRY_DISABLED), en plus de son arrêt automatique en CI.
- **Raison** : Aucun traceur, y compris pendant la construction sur un poste local.
