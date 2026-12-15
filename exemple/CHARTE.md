# Charte du site (exemple neutre du gabarit)

Exemple de charte, utilisé tant que le site n'a pas sa propre `CHARTE.md` à la racine du dépôt.
Chaque site la remplace par la charte rédigée par l'agent communication.

## Positionnement et ton

- Public : toute personne qui découvre le projet.
- Ton : clair, direct, bienveillant ; phrases courtes, lisibles sur mobile.
- Uniquement des faits vérifiables : ni faux avis, ni faux chiffres.

## Palette

Les déclarations ci-dessous sont lues à la construction et remplacent les valeurs par défaut de la feuille de
styles. Contraste minimal (WCAG AA) : 4,5:1 pour le texte, 3:1 pour le contour de focus.

```css
--couleur-fond: #ffffff;
--couleur-surface: #f3f4f1;
--couleur-texte: #1c1c1e;
--couleur-texte-doux: #4b4b52;
--couleur-accent: #1f5f8b;
--couleur-sur-accent: #ffffff;
--couleur-focus: #9a3412;
--couleur-bordure: #d6d7d2;
```

## Typographies

Polices libres, auto-hébergées (paquets @fontsource), jamais chargées depuis un autre site.

```css
--police-texte: "Atkinson Hyperlegible", system-ui, sans-serif;
--police-titres: "Atkinson Hyperlegible", system-ui, sans-serif;
```

## Visuels

- En priorité, de vraies captures de l'application (dossier `public/captures/`).
- Sinon, illustrations SVG originales ou photos libres de droits, citées dans `CREDITS.md`.
- Toujours un texte alternatif qui décrit l'image.
