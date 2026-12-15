// Contrôles du site construit (dist/), lancés à la fin de « npm run build » avec les mêmes SITE_URL et BASE_PATH.
// Sans dist/ (npm test seul, avant toute construction), ces tests sont sautés.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { normaliserBase } from "../src/lib/base.mjs";

const DIST = fileURLToPath(new URL("../dist/", import.meta.url));
const BASE = normaliserBase(process.env.BASE_PATH);
const sansDist = !existsSync(join(DIST, "index.html")) && "dist/ absent : lance npm run build";

function fichiers(dossier, extension) {
  return readdirSync(dossier).flatMap((nom) => {
    const chemin = join(dossier, nom);
    if (statSync(chemin).isDirectory()) return fichiers(chemin, extension);
    return chemin.endsWith(extension) ? [chemin] : [];
  });
}
const lire = (chemin) => readFileSync(join(DIST, chemin), "utf8");
const pages = () => (sansDist ? [] : fichiers(DIST, ".html").map((c) => [relative(DIST, c), readFileSync(c, "utf8")]));
const attributs = (html, nom) => [...html.matchAll(new RegExp(`\\s${nom}="([^"]*)"`, "g"))].map((m) => m[1]);

test("pages et fichiers attendus", { skip: sansDist }, () => {
  for (const f of ["index.html", "404.html", "mentions-legales/index.html", "confidentialite/index.html", "robots.txt",
    "sitemap.xml", "favicon.svg"]) {
    assert.ok(existsSync(join(DIST, f)), f);
  }
});

test("chaque page : lang fr, titre, description, un seul h1, repères et lien d'évitement", { skip: sansDist }, () => {
  for (const [nom, html] of pages()) {
    assert.match(html, /<html lang="fr"/, nom);
    assert.match(html, /<title>[^<]+<\/title>/, nom);
    assert.match(html, /<meta name="description" content="[^"]+"/, nom);
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1"/, nom);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${nom} : un seul h1`);
    for (const repere of ["<header", "<main id=\"contenu-principal\"", "<footer", "href=\"#contenu-principal\""]) assert.ok(html.includes(repere), `${nom} : ${repere}`);
    assert.ok(html.includes(`href="${BASE}mentions-legales/"`) && html.includes(`href="${BASE}confidentialite/"`), `${nom} : pied de page`);
  }
});

test("titres hiérarchisés : aucun niveau sauté", { skip: sansDist }, () => {
  for (const [nom, html] of pages()) {
    const niveaux = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
    niveaux.forEach((n, i) => assert.ok(i === 0 || n <= niveaux[i - 1] + 1, `${nom} : h${niveaux[i - 1]} puis h${n}`));
  }
});

test("identifiants de structure uniques (lien d'évitement, sections, titres)", { skip: sansDist }, () => {
  for (const [nom, html] of pages()) {
    const ids = attributs(html, "id");
    for (const id of ids.filter((i) => i === "contenu-principal" || /^(section|titre)-/.test(i))) {
      assert.equal(ids.filter((i) => i === id).length, 1, `${nom} : id="${id}" en double`);
    }
    for (const cible of attributs(html, "aria-labelledby")) assert.ok(ids.includes(cible), `${nom} : ${cible} introuvable`);
  }
});

test("la page 404 reste indexable (pas de noindex) et sans adresse canonique", { skip: sansDist }, () => {
  const html = lire("404.html");
  assert.doesNotMatch(html, /noindex/i);
  assert.doesNotMatch(html, /rel="canonical"/);
});

test("liens et ressources internes sous la base (import.meta.env.BASE_URL)", { skip: sansDist }, () => {
  for (const [nom, html] of pages()) {
    for (const valeur of [...attributs(html, "href"), ...attributs(html, "src")]) {
      if (valeur.startsWith("/") && !valeur.startsWith("//")) assert.ok(valeur.startsWith(BASE), `${nom} : ${valeur} hors de ${BASE}`);
    }
  }
});

test("aucune ressource tierce, aucun formulaire, images avec alt", { skip: sansDist }, () => {
  for (const [nom, html] of pages()) {
    assert.doesNotMatch(html, /<form[\s>]/i, `${nom} : formulaire`);
    assert.doesNotMatch(html, /<iframe[\s>]/i, `${nom} : iframe`);
    for (const valeur of [...attributs(html, "src"), ...attributs(html, "srcset"), ...attributs(html, "poster")]) {
      assert.doesNotMatch(valeur, /^(https?:)?\/\//, `${nom} : ressource tierce ${valeur}`);
    }
    for (const balise of html.match(/<link\s[^>]*>/g) || []) {
      if (!/rel="canonical"/.test(balise)) assert.doesNotMatch(balise, /href="(https?:)?\/\//, `${nom} : ${balise}`);
    }
    for (const img of html.match(/<img\s[^>]*>/g) || []) assert.match(img, /\salt="/, `${nom} : ${img} sans alt`);
  }
  for (const css of fichiers(DIST, ".css")) {
    const urls = [...readFileSync(css, "utf8").matchAll(/url\(\s*['"]?([^'")]+)/g)].map((m) => m[1]);
    for (const u of urls) assert.doesNotMatch(u, /^(https?:)?\/\//, `${relative(DIST, css)} : ${u}`);
    assert.doesNotMatch(readFileSync(css, "utf8"), /@import\s+(url\()?['"]?(https?:)?\/\//, relative(DIST, css));
  }
});

test("robots.txt cite sitemap.xml à l'adresse du site", { skip: sansDist }, () => {
  const robots = lire("robots.txt");
  const sitemap = robots.match(/^Sitemap: (\S+)$/m)?.[1];
  assert.ok(sitemap, "ligne Sitemap");
  const url = new URL(sitemap);
  assert.equal(url.pathname, `${BASE}sitemap.xml`);
  if (process.env.SITE_URL) assert.equal(url.origin, new URL(process.env.SITE_URL).origin);
  assert.match(lire("sitemap.xml"), /<sitemapindex/);
  const pagesDuPlan = [...lire("sitemap-0.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  assert.ok(pagesDuPlan.includes(BASE) && pagesDuPlan.includes(`${BASE}mentions-legales/`), pagesDuPlan.join(" "));
  assert.ok(!pagesDuPlan.some((p) => p.includes("404")), "la 404 n'est pas dans le plan du site");
});

test("mentions légales et confidentialité", { skip: sansDist }, () => {
  const mentions = lire("mentions-legales/index.html");
  assert.match(mentions, /personne physique, à titre non professionnel/);
  assert.match(mentions, /6-III-2/);
  assert.match(mentions, /GitHub, Inc\./);
  const confidentialite = lire("confidentialite/index.html");
  assert.match(confidentialite, /aucun cookie/);
  assert.match(confidentialite, /aucun traceur/);
  assert.match(confidentialite, /ne collecte aucune donnée/);
});
