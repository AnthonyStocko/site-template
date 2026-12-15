// Variables CSS de la charte graphique, lues dans CHARTE.md à la construction.
// CHARTE.md est rédigé par l'agent communication : son contenu est une donnée, filtré strictement avant d'entrer
// dans la feuille de styles (aucune ressource externe, aucune sortie de la règle :root).

const DECLARATION = /(--[a-z][a-z0-9-]*)\s*:\s*([^;\n]+);/gi;
// Fonctions CSS admises dans une valeur : couleurs et calculs, jamais url(), image-set() ni src().
const FONCTIONS_ADMISES = new Set([
  "rgb", "rgba", "hsl", "hsla", "hwb", "lab", "lch", "oklab", "oklch", "color", "color-mix",
  "var", "calc", "clamp", "min", "max",
]);
const CARACTERES_ADMIS = /^[\w\s#%,.()'"+\-/*]+$/;

/** Vrai si la valeur peut entrer sans risque dans une déclaration CSS. */
export function valeurSure(valeur) {
  if (!valeur || valeur.length > 200 || !CARACTERES_ADMIS.test(valeur)) return false;
  if (valeur.includes("/*") || valeur.includes("*/")) return false;
  let profondeur = 0;
  for (const c of valeur) {
    if (c === "(") profondeur += 1;
    if (c === ")") profondeur -= 1;
    if (profondeur < 0) return false;
  }
  if (profondeur !== 0) return false;
  if ((valeur.match(/"/g) || []).length % 2 || (valeur.match(/'/g) || []).length % 2) return false;
  const fonctions = [...valeur.matchAll(/([a-z-]+)\s*\(/gi)].map((m) => m[1].toLowerCase());
  return fonctions.every((f) => FONCTIONS_ADMISES.has(f));
}

/**
 * Déclarations « --nom: valeur; » trouvées dans le texte (blocs de code compris), dans l'ordre ; la dernière
 * déclaration d'un nom l'emporte. Les valeurs non sûres sont écartées et listées dans `ecartees`.
 */
export function lireVariablesCharte(texte) {
  const variables = new Map();
  const ecartees = [];
  for (const [, nom, brute] of String(texte ?? "").matchAll(DECLARATION)) {
    const valeur = brute.replace(/`/g, "").trim();
    if (valeurSure(valeur)) variables.set(nom.toLowerCase(), valeur);
    else ecartees.push(nom.toLowerCase());
  }
  return { variables, ecartees };
}

/** Règle CSS à placer après la feuille de styles ; « :root:root » l'emporte sur les valeurs par défaut. */
export function regleCharte(variables) {
  if (!variables.size) return "";
  const lignes = [...variables].map(([nom, valeur]) => `${nom}:${valeur}`);
  return `:root:root{${lignes.join(";")}}`;
}
