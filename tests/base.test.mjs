import { test } from "node:test";
import assert from "node:assert/strict";
import { estCheminInterne, normaliserBase, prefixerBase } from "../src/lib/base.mjs";

test("normaliserBase : racine sans BASE_PATH, barres ajoutées sinon", () => {
  assert.equal(normaliserBase(undefined), "/");
  assert.equal(normaliserBase(""), "/");
  assert.equal(normaliserBase("/"), "/");
  assert.equal(normaliserBase("/mon-site"), "/mon-site/");
  assert.equal(normaliserBase("mon-site/"), "/mon-site/");
  assert.equal(normaliserBase(" //mon-site// "), "/mon-site/");
});

test("prefixerBase : chemins internes sous la base", () => {
  assert.equal(prefixerBase("/", ""), "/");
  assert.equal(prefixerBase("/", "confidentialite/"), "/confidentialite/");
  assert.equal(prefixerBase("/mon-site/", ""), "/mon-site/");
  assert.equal(prefixerBase("/mon-site", "/captures/a.png"), "/mon-site/captures/a.png");
  assert.equal(prefixerBase("/mon-site/", "confidentialite/"), "/mon-site/confidentialite/");
});

test("prefixerBase : un chemin déjà sous la base n'est pas doublé", () => {
  assert.equal(prefixerBase("/mon-site/", "/mon-site/captures/a.png"), "/mon-site/captures/a.png");
  assert.equal(prefixerBase("/mon-site/", "/mon-site"), "/mon-site");
  assert.equal(prefixerBase("/mon-site/", "/mon-site-bis/"), "/mon-site/mon-site-bis/");
});

test("prefixerBase : URL externes, mailto, ancres inchangées", () => {
  for (const c of ["https://example.org/", "mailto:a@example.org", "//cdn.example.org/x.js", "#contenu"]) {
    assert.equal(prefixerBase("/mon-site/", c), c);
  }
});

test("estCheminInterne", () => {
  assert.equal(estCheminInterne("/captures/a.png"), true);
  assert.equal(estCheminInterne("//cdn.example.org/a.png"), false);
  assert.equal(estCheminInterne("https://example.org/"), false);
  assert.equal(estCheminInterne("captures/a.png"), false);
  assert.equal(estCheminInterne(undefined), false);
});
