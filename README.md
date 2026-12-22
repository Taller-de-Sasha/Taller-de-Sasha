# Taller de Sasha

Página de presentación del **Taller de oficio con HIA**: quién lo
coordina, qué es, cómo funciona, grupos/horarios y precio.

**Sitio en vivo:** <https://taller.saxa.xyz/> (dominio propio en Cloudflare, apuntando a
GitHub Pages — ver `CNAME`; el alias `taller-de-sasha.github.io` sigue funcionando).

## Qué es esto, técnicamente

Un sitio estático en HTML y CSS, sin JavaScript. Solo el blog tiene un
paso de build (Node, sin dependencias):

- `index.html` + `styles.css` — todo el contenido (bio, FAQ, método,
  grupos, precio). Texto corrido, sin dependencias.
- `fonts/`, `img/` — IBM Plex Mono embebida e ilustraciones SVG.
- `posts/*.md` — el blog. Cada archivo es una página en
  `/blog/<slug>/` (el slug es el nombre del archivo, o `slug:` en el
  front matter). `just blog` las genera en `blog/` (ignorado por git;
  lo arma el workflow al desplegar), junto con `blog/feed.xml` (RSS),
  `blog/llms.txt` y una copia `index.md` de cada post (el `/llms.txt` de
  la raíz es a mano). `just new <slug>` crea un borrador con su front
  matter. Sin dependencias: ver `scripts/build-blog.mjs`.
- Borradores y series: `draft: true` deja un post fuera del build normal
  (ni página, ni índice, ni RSS); `just serve` lo arma igual, en
  `/blog/<slug>/` y en el índice con fondo distinto y etiqueta
  "Borrador". `series: Nombre` agrupa posts en
  `/blog/series/<nombre>/` con "parte N de M" y anterior/siguiente.

Un post empieza con front matter:

```
---
title: Título
date: 2026-12-17
description: Frase para el índice y para compartir (opcional)
---
```

Cada línea del front matter es `clave: valor` en una sola línea (no se
admiten valores multilínea como `>` o `|`). El cuerpo empieza en `##`: el
título (`#`) sale de `title`. El build falla, nombrando el archivo, si el
front matter es inválido, si el cuerpo usa `#` o si queda un bloque de
código sin cerrar.

## Desarrollo local

```sh
just serve         # http://localhost:8765/index.html
just ci            # escenarios visuales + contratos de ah
```

`just props` corre las propiedades del blog con
[Hegel](https://hegel.dev/) (`tests/`) y `just fuzz` explora el sitio con
[Bombadil](https://bombadil.bot/) (cada corrida arranca a 1024 o a 360 px y
Bombadil redimensiona la ventana en los cortes de las media queries), contra las propiedades de
`bombadil/specification.ts` (un solo `<h1>`, título, imágenes con `alt`, sin
desborde horizontal, y las de serie: sin errores en consola ni 4xx/5xx).
`just fuzz` necesita Chrome (`CHROME=/ruta/a/chrome`, o el de
`~/.cache/ms-playwright`). Las dependencias (`package.json`) son solo de
desarrollo: `just deps` las instala y el sitio y el deploy no usan npm.

`just shell` corre `shellcheck` (`scripts/check-shell.sh`) sobre los archivos
`.sh`, las recetas con shebang del `justfile` y los bloques `run:` de los
workflows (con `actionlint`). Las recetas sin shebang quedan afuera: cada línea
corre en su propio `sh -c`. Necesita `shellcheck`, `jq`, `just` y `actionlint`
instalados; si falta alguno sale con código 2 y lo nombra. Es un comando de
pre-commit en `lefthook.yml` (con `--staged`, que revisa el índice en vez del
árbol de trabajo), corre en `just lint` y en `just ci`, y sus escenarios
`shell-*` (`just check 'shell-*'`) fijan qué revisa y qué no.

`just lint` corre además `typos` (código y configs; la prosa en español queda
afuera, ver `_typos.toml`) y `vale` sobre `posts/` y este README. Vale usa
el diccionario hunspell `es_ES` (`DICPATH`, por defecto
`~/.local/share/hunspell`); las palabras propias van en
`.vale/styles/config/vocabularies/Taller/accept.txt`.

## Despliegue

`.github/workflows/deploy-pages.yml` corre los escenarios `blog-*` y las
propiedades de Hegel (Node 24); si fallan, no despliega. Después copia el sitio y lo publica a
GitHub Pages en cada push a `main` (build type: GitHub Actions). No
hay rama `gh-pages`.
