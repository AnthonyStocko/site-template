import { test } from "node:test";
import assert from "node:assert/strict";
import { liensSousLaBase } from "../src/lib/liens-markdown.mjs";

// Contexte minimal du moteur Markdown : enregistre les propriétés modifiées.
function visiter(plugin, node) {
  const modifs = {};
  plugin.element.visit(node, { setProperty: (_n, cle, valeur) => { modifs[cle] = valeur; } });
  return modifs;
}

test("liens et images internes préfixés par la base", () => {
  const plugin = liensSousLaBase("/mon-site/");
  assert.deepEqual(plugin.element.filter.sort(), ["a", "img"]);
  assert.deepEqual(visiter(plugin, { tagName: "a", properties: { href: "/confidentialite/" } }), { href: "/mon-site/confidentialite/" });
  assert.deepEqual(visiter(plugin, { tagName: "img", properties: { src: "/captures/a.png" } }), { src: "/mon-site/captures/a.png" });
});

test("URL externes, ancres, chemins relatifs et liens sans adresse inchangés", () => {
  const plugin = liensSousLaBase("/mon-site/");
  for (const href of ["https://example.org/", "mailto:a@example.org", "#x", "page/", "//cdn.example.org/a"]) {
    assert.deepEqual(visiter(plugin, { tagName: "a", properties: { href } }), {}, href);
  }
  assert.deepEqual(visiter(plugin, { tagName: "a", properties: {} }), {});
  assert.deepEqual(visiter(plugin, { tagName: "img" }), {});
});

test("à la racine, le chemin est gardé tel quel", () => {
  assert.deepEqual(visiter(liensSousLaBase("/"), { tagName: "a", properties: { href: "/x/" } }), { href: "/x/" });
});
