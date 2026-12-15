// Configuration du gabarit des sites vitrines.
// SITE_URL (origine, ex. https://anthonystocko.github.io) et BASE_PATH (ex. /mon-site) sont passés par le workflow
// de déploiement GitHub Pages. Sans eux (CI, poste local), le site est construit à la racine « / » d'une origine
// locale : seuls sitemap.xml et robots.txt la mentionnent.
import { readFileSync } from "node:fs";
import { copyFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { satteri } from "@astrojs/markdown-satteri";
import { normaliserBase } from "./src/lib/base.mjs";
import { liensSousLaBase } from "./src/lib/liens-markdown.mjs";
import { lireVariablesCharte, regleCharte } from "./src/lib/charte.mjs";
import { fichierCharte } from "./src/lib/sources.mjs";

// Aucun traceur, y compris pendant la construction : télémétrie d'Astro coupée.
process.env.ASTRO_TELEMETRY_DISABLED ||= "1";

const SITE_PAR_DEFAUT = "http://localhost:4321";
const site = (process.env.SITE_URL || "").trim() || SITE_PAR_DEFAUT;
const base = normaliserBase(process.env.BASE_PATH);

// Palette et typographies : déclarations « --nom: valeur; » de CHARTE.md (sinon exemple/CHARTE.md), qui
// remplacent les valeurs par défaut de src/styles/global.css. Les valeurs refusées sont signalées, sans leur contenu.
const racine = fileURLToPath(new URL(".", import.meta.url));
const charte = fichierCharte(racine);
const { variables, ecartees } = lireVariablesCharte(readFileSync(new URL(charte, import.meta.url), "utf8"));
if (ecartees.length) {
  console.warn(`[charte] ${charte} : valeur refusée pour ${ecartees.join(", ")} (caractères ou fonction CSS non admis).`);
}

// sitemap.xml : @astrojs/sitemap écrit sitemap-index.xml (+ sitemap-0.xml) ; sitemap.xml en est la copie,
// à l'adresse attendue et citée par robots.txt.
const sitemapXml = {
  name: "sitemap-xml",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      await copyFile(new URL("sitemap-index.xml", dir), new URL("sitemap.xml", dir));
    },
  },
};

export default defineConfig({
  site,
  base,
  output: "static",
  outDir: "./dist",
  trailingSlash: "ignore",
  build: { format: "directory" },
  // Pas d'optimisation d'images à la construction (évite la dépendance native sharp) : les images sont servies
  // telles quelles depuis public/ (voir README pour les formats conseillés).
  image: { service: { entrypoint: "astro/assets/services/noop" } },
  markdown: {
    processor: satteri({ hastPlugins: [liensSousLaBase(base)] }),
  },
  integrations: [sitemap(), sitemapXml],
  devToolbar: { enabled: false },
  vite: {
    define: {
      __REGLE_CHARTE__: JSON.stringify(regleCharte(variables)),
      __SITE_PUBLIE__: JSON.stringify(site !== SITE_PAR_DEFAUT),
    },
  },
});
