// Répartition des textes (textes/*.md) entre l'accueil, ses sections et les pages à part entière.

// Adresses des pages fixes du gabarit : un texte-page ne peut pas les prendre.
export const PAGES_RESERVEES = new Set(["accueil", "index", "mentions-legales", "confidentialite", "404"]);

const parOrdre = (a, b) => a.data.ordre - b.data.ordre || a.id.localeCompare(b.id, "fr");

/**
 * entrees : [{ id, data: { titre, description, ordre, page } }] (collection « textes »).
 * Rend { accueil, sections, pages } triés par « ordre » puis par nom ; lève une erreur explicite si accueil.md
 * manque ou si un texte-page prend l'adresse d'une page fixe.
 */
export function repartirTextes(entrees) {
  const accueil = entrees.find((e) => e.id === "accueil");
  if (!accueil) throw new Error("textes/accueil.md est obligatoire : il ouvre la page d'accueil.");
  const autres = entrees.filter((e) => e !== accueil).sort(parOrdre);
  const pages = autres.filter((e) => e.data.page);
  for (const p of pages) {
    if (PAGES_RESERVEES.has(p.id)) {
      throw new Error(`textes/${p.id}.md : « ${p.id} » est une page fixe du gabarit, renomme le fichier.`);
    }
  }
  return { accueil, sections: autres.filter((e) => !e.data.page), pages };
}
