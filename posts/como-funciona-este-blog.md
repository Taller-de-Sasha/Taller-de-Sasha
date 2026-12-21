---
title: Cómo funciona este blog
date: 2026-12-17
description: Cada post es un archivo Markdown y cada archivo es una página con su propia dirección.
draft: true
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

Después del bloque se escribe en Markdown: títulos con `##`, listas,
**negrita**, *cursiva*, `código`, [links](https://taller.saxa.xyz/),
imágenes, notas al pie[^ejemplo] y fórmulas: escribís `$e^{i\pi}$` y el
armado la publica como $e^{i\pi}$.

[^ejemplo]: Como esta: el `[^ejemplo]` va en el texto y la definición en una línea propia; el pie la muestra con el número y el vínculo de vuelta.

> Las citas también andan.

Estas son todas las claves del bloque. Cualquier otra hace fallar el armado,
para que una errata no pase inadvertida.

- `title`: el título. Obligatoria.
- `date`: la fecha, `AAAA-MM-DD`. Obligatoria.
- `description`: la frase del índice y del RSS.
- `slug`: una dirección distinta del nombre del archivo.
- `series`: el nombre de la serie a la que pertenece.
- `draft`: `true` mientras es un borrador.

## Borradores

`just new mi-post` crea el archivo con `draft: true`. Un borrador no aparece en
el índice, ni en el RSS, ni en las series, y el sitio publicado no tiene su
página. Para verlo mientras lo escribís:

```
just serve
```

Ese comando arma también los borradores. Aparecen en el índice con otro fondo
y la etiqueta "Borrador", y cada uno tiene su página en `/blog/mi-post/` con un
aviso. Siguen fuera del RSS y de las series. Para publicarlo, borrá la línea
`draft: true` y revisá la fecha.

## Series

Los posts que comparten el mismo `series:` forman una serie. Cada uno dice
en qué parte está ("parte 2 de 3") y enlaza al anterior y al siguiente. La
serie tiene su propia página en `/blog/series/<nombre>/`, con las partes en
orden, de la más vieja a la más nueva.

El nombre se escribe igual en todos los posts de la serie.

## Cómo se publica

Al hacer push a `main`, GitHub arma las páginas y las publica. No hay nada
más que hacer.
