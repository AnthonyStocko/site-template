import { test } from "node:test";
import assert from "node:assert/strict";
import { repartirTextes } from "../src/lib/textes.mjs";

const texte = (id, ordre = 100, page = false) => ({ id, data: { titre: id, description: id, ordre, page } });

test("accueil à part, sections et pages triées par ordre puis par nom", () => {
  const r = repartirTextes([texte("b", 20), texte("accueil", 0), texte("c", 5, true), texte("a", 20), texte("d", 1, true)]);
  assert.equal(r.accueil.id, "accueil");
  assert.deepEqual(r.sections.map((t) => t.id), ["a", "b"]);
  assert.deepEqual(r.pages.map((t) => t.id), ["d", "c"]);
});

test("accueil.md seul suffit", () => {
  const r = repartirTextes([texte("accueil", 0, true)]);
  assert.deepEqual([r.sections.length, r.pages.length], [0, 0]);
});

test("sans accueil.md : erreur explicite", () => {
  assert.throws(() => repartirTextes([texte("a")]), /accueil\.md est obligatoire/);
});

test("un texte-page ne prend pas l'adresse d'une page fixe", () => {
  for (const id of ["mentions-legales", "confidentialite", "404", "index"]) {
    assert.throws(() => repartirTextes([texte("accueil"), texte(id, 1, true)]), /page fixe du gabarit/);
  }
  // En section, le nom ne crée pas de page : pas de conflit.
  assert.equal(repartirTextes([texte("accueil"), texte("confidentialite")]).sections.length, 1);
});
