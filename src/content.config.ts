// Textes du site, lus à la construction dans textes/*.md (rédigés par l'agent communication ; à défaut, l'exemple
// neutre exemple/textes/*.md du gabarit).
// Front matter : titre, description, ordre ; « page: true » fait d'un texte une page à part entière,
// sinon c'est une section de l'accueil. accueil.md ouvre l'accueil (titre = h1 du site).
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { fileURLToPath } from "node:url";
import { z } from "astro/zod";
import { dossierTextes } from "./lib/sources.mjs";

// Racine du dépôt (parent de src/), comme pour CHARTE.md dans astro.config.mjs, quel que soit le dossier courant.
const RACINE = fileURLToPath(new URL("..", import.meta.url));

const textes = defineCollection({
  loader: glob({ pattern: "*.md", base: `./${dossierTextes(RACINE)}` }),
  schema: z
    .object({
      titre: z.string().trim().min(1),
      description: z.string().trim().min(1),
      ordre: z.number().int().default(100),
      page: z.boolean().default(false),
      // Facultatifs, lus dans accueil.md seulement : nom du site (sinon le titre) et lien de contact.
      nom: z.string().trim().min(1).optional(),
      contact: z
        .string()
        .trim()
        .regex(/^(mailto:[^\s<>"]+@[^\s<>"]+|https:\/\/[^\s<>"]+)$/, "contact : une adresse mailto: ou https://")
        .optional(),
      contact_libelle: z.string().trim().min(1).optional(),
    }),
});

export const collections = { textes };
