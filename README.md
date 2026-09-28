# Scripture Measure

A responsive Progressive Web App for understanding biblical measurements in modern U.S. Imperial and metric units.

## Architecture

- **Canonical measurement layer:** original Hebrew/Aramaic/Greek concept → measure record.
- **Translation layer:** BSB, WEB, KJV, and ASV are display renderings rather than the source of measurement identity.
- **Responsive UI:** wide desktop web layout; mobile web and installed PWA share the same mobile-first interface.
- **Visuals:** development placeholders only until each illustration is intentionally designed and approved.
- **Uncertainty:** defined relationships, approximations, estimated ranges, contextual expressions, and disputed measures are represented explicitly.
- **Scope:** MVP exposes biblical measures only; the data model can later accept additional historical collections.

## Local development

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

Vite is configured for the GitHub Pages repository path `/scripture-measure/`.

## Current build

The initial application branch contains the complete frozen MVP measurement catalog, responsive Converter, Measures library/detail views, Scripture concept demonstration, Saved measures, Settings, local preferences, and PWA shell.
