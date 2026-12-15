// Chemins du site sous la base de publication (BASE_PATH sur GitHub Pages, « / » sans elle).
// Sans dépendance à Astro : utilisé par astro.config.mjs, les pages et les tests.

/** Base normalisée : commence et finit par « / » (« / », « /mon-site/ »). */
export function normaliserBase(base) {
  const nettoyee = String(base ?? "").trim().replace(/^\/+|\/+$/g, "");
  return nettoyee ? `/${nettoyee}/` : "/";
}

/** Vrai pour un chemin interne absolu (« /captures/a.png »), faux pour « //hote », une URL ou un ancre. */
export function estCheminInterne(chemin) {
  return typeof chemin === "string" && chemin.startsWith("/") && !chemin.startsWith("//");
}

/**
 * Chemin interne préfixé par la base : lien("/mon-site/", "confidentialite/") -> "/mon-site/confidentialite/".
 * Un chemin déjà préfixé par la base est rendu tel quel ; les URL externes, mailto:, ancres ne sont pas touchés.
 */
export function prefixerBase(base, chemin = "") {
  const b = normaliserBase(base);
  const c = String(chemin ?? "");
  if (/^[a-z][a-z0-9+.-]*:/i.test(c) || c.startsWith("//") || c.startsWith("#")) return c;
  if (b !== "/" && (c === b.slice(0, -1) || c.startsWith(b))) return c;
  return b + c.replace(/^\/+/, "");
}
