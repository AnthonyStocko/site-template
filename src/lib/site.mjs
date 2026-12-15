// Informations communes aux pages, tirées de textes/accueil.md.
import { getCollection } from "astro:content";
import { repartirTextes } from "./textes.mjs";
import { lien } from "./lien.mjs";

export async function lireSite() {
  const { accueil, sections, pages } = repartirTextes(await getCollection("textes"));
  return {
    accueil,
    sections,
    pages,
    nom: accueil.data.nom ?? accueil.data.titre,
    contact: accueil.data.contact,
    contactLibelle: accueil.data.contact_libelle,
    navigation: [
      { libelle: "Accueil", href: lien("") },
      ...pages.map((p) => ({ libelle: p.data.titre, href: lien(`${p.id}/`) })),
    ],
  };
}
