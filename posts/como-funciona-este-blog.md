---
title: Cómo funciona este blog
date: 2026-12-17
description: Cada post es un archivo Markdown y cada archivo es una página con su propia dirección.
---

Cada post es un archivo en la carpeta `posts/`. El nombre del archivo es la
dirección de la página: `posts/mi-primer-post.md` se publica en
`/blog/mi-primer-post/`.

## Cómo se escribe un post

Arriba del archivo va un bloque con los datos del post:

```
---
title: El título
date: 2026-12-17
description: Una frase que aparece en el índice y al compartir el link.
---
```

Si querés una dirección distinta del nombre del archivo, agregá una línea
`slug: otra-direccion`.

Después del bloque se escribe en Markdown: títulos con `##`, listas,
**negrita**, *cursiva*, `código`, [links](https://taller.saxa.xyz/) e
imágenes.

> Las citas también andan.

## Cómo se publica

Al hacer push a `main`, GitHub arma las páginas y las publica. No hay nada
más que hacer.
