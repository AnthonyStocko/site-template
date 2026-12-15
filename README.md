# site-template
Gabarit des sites vitrines

Dépôt public marqué « modèle » : chaque site vitrine en est une copie. Site statique construit avec
[Astro](https://astro.build/) et publié sur GitHub Pages : responsive (mobile d'abord), accessible (WCAG 2.1 AA),
sans cookie, sans traceur, sans ressource tierce ni serveur. Outils libres et gratuits uniquement.

## Créer un site à partir du gabarit

L'agent chef le fait seul (procédure « créer un site ») ; à la main, c'est la même suite :

1. Sur GitHub, **Use this template › Create a new repository** (ou `POST /repos/AnthonyStocko/site-template/generate`),
   dépôt **public** : GitHub Pages n'est gratuit que pour un dépôt public.
2. **Settings › Pages › Source : GitHub Actions**. Le workflow `deploiement.yml` construit et publie le site à chaque
   fusion sur `main` (le gabarit lui-même n'est jamais déployé).
3. Ajouter à la racine du nouveau dépôt les livrables de l'agent communication : `CHARTE.md` et `textes/*.md` (voir
   plus bas). Tant qu'ils manquent, le site affiche l'exemple neutre du dossier `exemple/`.
4. Adapter si besoin : polices de la charte, visuels dans `public/`, script `captures`. Noter chaque choix dans
   `DECISIONS.md`, chaque ressource tierce dans `CREDITS.md`.

Le gabarit ne met volontairement ni `CHARTE.md` ni `textes/` à la racine : l'agent chef considère qu'un site qui les
a déjà a reçu ses textes, et ne demanderait plus à l'agent communication de les rédiger.

## Contenu, lu à la construction

### Textes : `textes/*.md`

Un fichier par page ou par section, en Markdown, avec un front matter :

```markdown
---
titre: Comment ça marche        # obligatoire : h1 d'une page, h2 d'une section, <title>
description: En trois étapes.   # obligatoire : balise meta description (SEO)
ordre: 20                       # facultatif (100 par défaut) : rang dans l'accueil ou dans la navigation
page: true                      # facultatif : page à part entière /comment-ca-marche/ ; sinon section de l'accueil
---

Le texte, en Markdown.
```

- `accueil.md` est **obligatoire** : son titre est le h1 de l'accueil, son texte l'introduction. Il peut aussi
  porter `nom` (nom du site dans l'en-tête et les titres ; sinon son titre), `contact` (une adresse `mailto:` ou
  `https://`, lien du pied de page : jamais de formulaire) et `contact_libelle` (texte de ce lien).
- Les autres fichiers sont des **sections** de l'accueil (titre en h2 : leurs intertitres commencent à `###`), ou des
  **pages** avec `page: true` (titre en h1 : intertitres à partir de `##`), listées dans la navigation. L'adresse
  d'une page est le nom du fichier ; `mentions-legales`, `confidentialite`, `404`, `index` et `accueil` sont
  réservés.
- Un champ manquant ou invalide arrête la construction avec un message clair.
- Liens et images internes s'écrivent depuis la racine du site : `[Confidentialité](/confidentialite/)`,
  `![Écran d'accueil de l'application](/captures/accueil.jpg)`. La base de publication (`/mon-site/`) est ajoutée
  à la construction. Le HTML brut écrit dans un texte n'est pas réécrit : les tests de construction le signalent.
- Chaque image a un texte alternatif qui la décrit (`![description](…)`).

### Charte : `CHARTE.md`

Document libre de l'agent communication. Les déclarations de variables CSS qu'il contient (`--nom: valeur;`, de
préférence dans un bloc de code `css`) remplacent, à la construction, les valeurs par défaut de
`src/styles/global.css`, le seul fichier de styles :

| Variable | Rôle |
| --- | --- |
| `--couleur-fond`, `--couleur-surface` | fond des pages, fond des sections alternées et du pied de page |
| `--couleur-texte`, `--couleur-texte-doux` | texte principal, texte secondaire |
| `--couleur-accent`, `--couleur-sur-accent` | liens et bouton de contact, texte sur l'accent |
| `--couleur-focus`, `--couleur-bordure` | contour du focus clavier, filets |
| `--police-texte`, `--police-titres` | familles de polices |

Contrastes à tenir (WCAG AA) : 4,5:1 pour le texte sur le fond et la surface, 3:1 pour le focus. Par sécurité,
une valeur qui contient autre chose que des couleurs, des nombres, des noms de police ou des fonctions de couleur et
de calcul (par exemple `url(…)`) est refusée et signalée à la construction.

Une **police** de la charte doit être auto-hébergée : installer son paquet [Fontsource](https://fontsource.org/)
(licence libre), l'importer en tête de `src/styles/global.css` (sous-ensemble `latin`), mettre à jour les deux
préchargements de `src/layouts/Base.astro`, et la citer dans `CREDITS.md`. Une police absente retombe sur la
police système.

### Pages fixes

`mentions-legales` (éditeur personne physique à titre non professionnel, art. 6-III-2 de la LCEN, sans nom ni
adresse ; hébergeur GitHub Pages, GitHub Inc.), `confidentialite` (aucun cookie, aucun traceur, aucune donnée
collectée), `404` (indexable, pour Lighthouse SEO). Le pied de page de chaque page y renvoie.
`sitemap.xml` (@astrojs/sitemap) et `robots.txt`, qui le cite, sont construits avec `SITE_URL` et `BASE_PATH`.

## Commandes

Node 22 (≥ 22.23.4, exigé par Astro 7) :

```sh
npm ci            # installe exactement package-lock.json
npm run dev       # aperçu local avec rechargement : http://localhost:4321
npm run build     # construit dist/, puis lance les tests (échec = construction en échec)
npm test          # tests seuls (ceux du site construit sont sautés sans dist/)
npm run preview   # sert dist/ en local
```

Variables lues à la construction (passées par `deploiement.yml`) :

| Variable | Exemple | Sans elle |
| --- | --- | --- |
| `SITE_URL` | `https://anthonystocko.github.io` | `http://localhost:4321`, pour sitemap.xml et robots.txt seulement ; pas d'adresse canonique |
| `BASE_PATH` | `/mon-site` | base `/` |

Tous les liens et ressources internes passent par `import.meta.env.BASE_URL` (fonction `lien()` de
`src/lib/lien.mjs`).

## Ce que le socle vérifie

Le socle est posé par l'agent chef et protégé : `.github/workflows/` et `lighthouserc.json` ne se modifient pas ici
(ils viennent de `gabarit_site/` de l'agent chef).

- **CI** (`ci.yml`, chaque pull request et `main`) : `npm ci`, `npm run captures` s'il existe, `npm run build`
  (dont les tests de ce dépôt), liens internes de `dist/` (linkinator, sans les liens externes), puis Lighthouse CI
  sur `dist/` : Performance 90, Accessibilité 95, Bonnes pratiques 90, SEO 95.
- **Déploiement** (`deploiement.yml`, chaque fusion sur `main`, pas pour le gabarit) : construction avec `SITE_URL`
  et `BASE_PATH` de GitHub Pages, puis publication.
- **Contrôle de l'adresse publique** (`controle-public.yml`, après chaque déploiement et chaque lundi) : réponse
  HTTP 200, Lighthouse aux mêmes seuils, captures mobile et ordinateur.

Les tests de `tests/` (lancés par `npm run build`) ajoutent : chaque page en `lang="fr"`, avec titre, description,
un seul h1, titres sans niveau sauté, repères (`header`, `main`, `footer`) et lien d'évitement ; liens et ressources
internes sous la base ; aucune ressource tierce, aucun formulaire ni iframe ; images avec `alt` ; 404 sans
`noindex` ; robots.txt et sitemap.xml à la bonne adresse ; contenu des pages légales ; lecture de la charte et des
textes.

## Captures de l'application (script `captures`, facultatif)

Absent du gabarit. Un site l'ajoute **seulement si l'application est accessible sans secret** (adresse publique,
sans compte ni jeton). La CI et le déploiement lancent `npm run captures` avant la construction : les captures
fraîches partent ainsi en ligne à chaque déploiement.

1. `npm install --save-dev playwright` (licence Apache-2.0).
2. Créer `scripts/captures.mjs` :

   ```js
   // Captures de l'application publique vers public/captures/ (aucun secret : l'adresse est publique).
   import { mkdir } from "node:fs/promises";
   import { chromium, devices } from "playwright";

   const APPLICATION = "https://exemple.github.io/mon-application/";   // adresse publique de l'application
   const VUES = [{ nom: "accueil", chemin: "" }];                      // une capture par écran à montrer

   await mkdir("public/captures", { recursive: true });
   const navigateur = await chromium.launch();
   try {
     const page = await navigateur.newPage({ ...devices["Pixel 7"] });
     for (const vue of VUES) {
       await page.goto(new URL(vue.chemin, APPLICATION).href, { waitUntil: "networkidle" });
       await page.screenshot({ path: `public/captures/${vue.nom}.jpg`, type: "jpeg", quality: 80 });
     }
   } catch (e) {
     // Application injoignable : on garde les captures déjà versionnées, sans bloquer la CI.
     console.warn(`Captures non mises à jour : ${e.message}`);
   } finally {
     await navigateur.close();
   }
   ```

3. Dans `package.json` : `"captures": "playwright install --with-deps chromium && node scripts/captures.mjs"`.
4. Versionner une première série de captures dans `public/captures/` (les textes y renvoient ; la vérification des
   liens échouerait sans elles), puis les citer dans les textes : `![Écran d'accueil de l'application](/captures/accueil.jpg)`.

Format conseillé : JPEG (qualité 80), largeur raisonnable, pour tenir le seuil de performance.

## Organisation

```
CHARTE.md, textes/        livrables du site (absents du gabarit)
exemple/                  exemple neutre, utilisé à défaut des livrables
public/                   fichiers servis tels quels (favicon, captures)
src/content.config.ts     schéma du front matter des textes
src/layouts/Base.astro    mise en page commune (en-tête, navigation, pied de page)
src/pages/                accueil, pages des textes, mentions légales, confidentialité, 404, robots.txt
src/styles/global.css     seul fichier de styles
src/lib/                  fonctions partagées ; base, charte, textes et sources, sans Astro, testées par tests/
astro.config.mjs          SITE_URL, BASE_PATH, sitemap, lecture de la charte
DECISIONS.md, CREDITS.md  journal des choix, ressources tierces et licences
```
