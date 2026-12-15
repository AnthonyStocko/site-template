// Où lire le contenu du site : CHARTE.md et textes/ à la racine du dépôt (livrables de l'agent communication),
// sinon l'exemple neutre du gabarit dans exemple/. Le gabarit ne met pas d'exemple à la racine : un site copié
// du gabarit doit voir CHARTE.md et textes/ absents, pour que l'agent chef les fasse rédiger.
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const EXEMPLE = "exemple";

function contientDesTextes(dossier) {
  try {
    return readdirSync(dossier).some((nom) => nom.endsWith(".md"));
  } catch {
    return false;
  }
}

/** Dossier des textes, relatif à la racine : « textes » s'il contient au moins un .md, sinon « exemple/textes ». */
export function dossierTextes(racine) {
  return contientDesTextes(join(racine, "textes")) ? "textes" : `${EXEMPLE}/textes`;
}

/** Fichier de charte, relatif à la racine : « CHARTE.md » s'il existe, sinon « exemple/CHARTE.md ». */
export function fichierCharte(racine) {
  return existsSync(join(racine, "CHARTE.md")) ? "CHARTE.md" : `${EXEMPLE}/CHARTE.md`;
}
