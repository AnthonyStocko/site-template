import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { lireVariablesCharte, regleCharte, valeurSure } from "../src/lib/charte.mjs";

test("l'exemple de charte donne palette et typographies", () => {
  const { variables, ecartees } = lireVariablesCharte(readFileSync(new URL("../exemple/CHARTE.md", import.meta.url), "utf8"));
  assert.deepEqual(ecartees, []);
  for (const nom of ["--couleur-fond", "--couleur-texte", "--couleur-accent", "--couleur-focus", "--police-texte", "--police-titres"]) {
    assert.ok(variables.has(nom), nom);
  }
});

test("déclarations en bloc de code, en code en ligne ou en texte ; la dernière l'emporte", () => {
  const texte = "```css\n--couleur-fond: #fff;\n```\nAccent : `--couleur-accent: #123456;`\n--couleur-fond: #fafafa;";
  const { variables } = lireVariablesCharte(texte);
  assert.equal(variables.get("--couleur-fond"), "#fafafa");
  assert.equal(variables.get("--couleur-accent"), "#123456");
});

test("valeurs admises : couleurs, fonctions de couleur, familles de polices", () => {
  for (const v of ["#1f5f8b", "rgb(10 20 30 / 50%)", "oklch(60% 0.1 250)", '"Atkinson Hyperlegible", system-ui, sans-serif',
    "color-mix(in srgb, var(--couleur-accent) 20%, white)", "calc(1rem + 2px)"]) {
    assert.equal(valeurSure(v), true, v);
  }
});

test("valeurs refusées : ressource externe, sortie de règle, échappements, guillemets ouverts", () => {
  for (const v of ["url(https://pisteur.example/x.png)", "image-set(\"a.png\" 1x)", "red}body{display:none", "</style><script>",
    "\\75 rl(x)", '"Inter, sans-serif', "red /* commentaire", "src(x)", "a)(", ""]) {
    assert.equal(valeurSure(v), false, v);
  }
  const { variables, ecartees } = lireVariablesCharte("--couleur-fond: url(https://pisteur.example/x.png);\n--couleur-texte: #111;");
  assert.deepEqual(ecartees, ["--couleur-fond"]);
  assert.deepEqual([...variables.keys()], ["--couleur-texte"]);
});

test("regleCharte : règle :root:root, vide sans variable", () => {
  assert.equal(regleCharte(new Map()), "");
  assert.equal(regleCharte(new Map([["--a", "#fff"], ["--b", "1rem"]])), ":root:root{--a:#fff;--b:1rem}");
});
