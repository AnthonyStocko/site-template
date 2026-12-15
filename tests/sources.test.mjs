import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { dossierTextes, fichierCharte } from "../src/lib/sources.mjs";

function depot(t) {
  const racine = mkdtempSync(join(tmpdir(), "gabarit-"));
  t.after(() => rmSync(racine, { recursive: true, force: true }));
  return racine;
}

test("sans CHARTE.md ni textes/ : l'exemple du gabarit", (t) => {
  const racine = depot(t);
  assert.equal(dossierTextes(racine), "exemple/textes");
  assert.equal(fichierCharte(racine), "exemple/CHARTE.md");
});

test("textes/ vide ou sans .md : toujours l'exemple", (t) => {
  const racine = depot(t);
  mkdirSync(join(racine, "textes"));
  writeFileSync(join(racine, "textes", "notes.txt"), "x");
  assert.equal(dossierTextes(racine), "exemple/textes");
});

test("livrables du site présents : ils remplacent l'exemple", (t) => {
  const racine = depot(t);
  mkdirSync(join(racine, "textes"));
  writeFileSync(join(racine, "textes", "accueil.md"), "---\ntitre: x\n---\n");
  writeFileSync(join(racine, "CHARTE.md"), "# Charte\n");
  assert.equal(dossierTextes(racine), "textes");
  assert.equal(fichierCharte(racine), "CHARTE.md");
});
