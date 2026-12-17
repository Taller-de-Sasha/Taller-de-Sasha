# Taller de Sasha

Página de presentación del **Taller de artesanía de software**: quién lo
coordina, qué es, cómo funciona, grupos/horarios y precio.

**Sitio en vivo:** <https://taller.saxa.xyz/> (dominio propio en Cloudflare, apuntando a
GitHub Pages — ver `CNAME`; el alias `taller-de-sasha.github.io` sigue funcionando).

## Qué es esto, técnicamente

Un sitio estático en HTML y CSS, sin JavaScript ni build:

- `index.html` + `styles.css` — todo el contenido (bio, FAQ, método,
  grupos, precio). Texto corrido, sin dependencias.
- `fonts/`, `img/` — IBM Plex Mono embebida e ilustraciones SVG.

## Desarrollo local

```sh
just serve         # http://localhost:8765/index.html
just ci            # escenarios visuales + contratos de ah
```

## Despliegue

`.github/workflows/deploy-pages.yml` copia el sitio y lo publica a
GitHub Pages en cada push a `main` (build type: GitHub Actions). No
hay rama `gh-pages`.
