// Tous les liens et ressources internes passent par import.meta.env.BASE_URL (BASE_PATH sur GitHub Pages).
import { prefixerBase } from "./base.mjs";

/** lien("confidentialite/") -> "/mon-site/confidentialite/" (ou "/confidentialite/" à la racine). */
export function lien(chemin = "") {
  return prefixerBase(import.meta.env.BASE_URL, chemin);
}
