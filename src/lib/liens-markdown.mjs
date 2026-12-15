// Extension du moteur Markdown d'Astro (Sätteri) : préfixe la base de publication aux liens et images internes
// écrits dans textes/*.md (« /captures/accueil.png », « /confidentialite/ »), qui casseraient sinon sous
// /mon-site/ sur GitHub Pages. Le HTML brut écrit dans le Markdown n'est pas réécrit (voir README).
import { estCheminInterne, prefixerBase } from "./base.mjs";

const ATTRIBUTS = { a: "href", img: "src" };

export function liensSousLaBase(base) {
  return {
    name: "liens-sous-la-base",
    element: {
      filter: Object.keys(ATTRIBUTS),
      visit(node, ctx) {
        const attribut = ATTRIBUTS[node.tagName];
        const valeur = node.properties?.[attribut];
        if (estCheminInterne(valeur)) ctx.setProperty(node, attribut, prefixerBase(base, valeur));
      },
    },
  };
}
