# Tasks

## 1. Pruebas primero (RED)
- [x] 1.1 `scripts/check-visual.mjs`: lee `charly/michael/ramp.json` copiado o referenciado como fuente de valores, y falla hoy en: colores acromáticos (CSS+SVG), sin `#c2541e`/`#f9f8f5`, fondos claro/oscuro, contraste por nivel, `@font-face` locales, sin raster, SVG con `aria-hidden`, frase del hero, cerámica acotada, tarjetas regla/escuadra/lápiz, cita antes de `#contacto`, workflow copia `fonts` e `img`, estructura (`#grupos #precio #contacto #dialogo`, `<noscript>`, `<script>`).
- [x] 1.2 Contratos TOML de `ah` para los escenarios automatizables (los 2 specs); el escenario "Widget interactivo" y "Móvil" quedan como verificación manual documentada. Correr `ah check --changes identidad-visual-taller`.

## 2. Estilos y fuentes (GREEN)
- [x] 2.1 `styles.css`: variables de la rampa, modo oscuro, `@font-face`, papel milimetrado en gris neutro.
- [x] 2.2 Tarjetas tipo etiqueta, cotas, trazos de lápiz, botón y énfasis por inversión.
- [x] 2.3 Workflow: copiar también `img/` a `_site/` (`fonts/` ya está).

## 3. Ilustraciones
- [x] 3.1 SVG en `img/`: veta, melamina con canto, regla, escuadra, serrucho, lápiz; `aria-hidden`, `currentColor`.

## 4. Contenido
- [x] 4.1 Hero con la línea central y madera → melamina; sin cerámica.
- [x] 4.2 Reordenar secciones e ids (`#metodo`, `#encuentro`, `#sobre-mi`, `#grupos` con `#precio`, `#preguntas`, `#contacto`); método con tres tarjetas regla / escuadra / lápiz.
- [x] 4.3 FAQ: reescribir "¿Qué es esto?" sin cerámica (literario + carpintería); cerámica solo en "¿Cómo funciona?" y `#grupos`; literario en la dinámica de encuentro; revisar `src/dialogo/*` por menciones.
- [x] 4.4 Cita de Oyola: descartada el 2026-12-17 (permiso sin confirmar); se elimina de la página, del spec y de los checks.
- [x] 4.5 Estructura y `<noscript>` intactos.
- [x] 4.7 (2026-12-17) Miércoles 19 hs pasa a `#programan`; hero con nota "no es consultoría ni urgencia"; FAQ "¿Para quién no es?" y "¿Cómo sé si es para mí?"; charla de 15 min en `#contacto`; `#sobre-mi` enlaza LinkedIn y la charla de PyDay. Spec, checks (`estructura`, `correo`, `enlaces`, `filtro`, `charla`) y contratos de `ah` actualizados.
- [x] 4.6 Hero reescrito (2026-12-17): título "Taller de oficio con IA", lema "Cambió el material. El oficio sigue." (reemplaza "Regla y Escuadra, no Serrucho y Martillo", que no se entendía sin carpintería), pregunta con el problema y madera → melamina; spec y `checks-content.mjs` actualizados.

- [x] 4.8 (2026-12-17) Feedback de visitantes: hero sin la melamina (ejemplos concretos, sello "no hace falta programar", "Mié 19 hs (para quienes programan)"); FAQ desplegable con la pregunta de programar abierta y las de venta primero; sellos `NN / 08`; fondo que va de la veta a la cuadrícula; `#contacto` invertido. Specs y checks (`hero`, `faq-desplegable`, `sellos`, `fondo`) actualizados.

- [x] 4.9 (2026-12-17) Se quita la veta de fondo (confundía; queda la cuadrícula sola) y los sellos `NN / 08` pasan a un rectángulo de 2×4 cuadrados que se pintan según la sección. Checks `fondo` y `sellos` reemplazados por `progreso` y `contacto-invertido`.

- [x] 4.10 (2026-12-18) Edición frase por frase (estilo Hemingway) y estructura de ocho bloques (hero + siete secciones): hero en una sola decisión (botón a `#contacto`, fecha límite y correo al lado; sin bio, selector ni aclaración de consultoría), menú de tres enlaces ("Grupos · Preguntas · Precio y anotarme"), `#programan` pasa a la tercera tarjeta de `#grupos`, FAQ reordenado con "¿Para quién no es?" fusionada en "¿Cómo sé si es para mí?", se retira la cerámica, pie sin enlace a `#empresas`, `#empresas` dice que es aparte del taller y que no resuelve urgencias, progreso 2–8 de 8. Etiqueta del hero en contorno, filete simple en los títulos de sección, botón del hero a ancho completo en móvil. Specs, checks (`hero`, `hero-datos`, `estructura`, `menu`, `sin-ceramica`, `filtro`, `pie`, `enlaces`, `correo`, `progreso`) y contratos de `ah` actualizados.

- [x] 4.11 (2026-12-18) El costo se mueve al final y se funde con la inscripción: `#contacto` ("Precio y anotarme", fondo invertido) es el único lugar donde se actúa, con dos tarjetas de plan (1 mes $200.000; plan de 3 meses $500.000, 12 encuentros) cuyo botón abre un formulario en `popover` (sin JS) con grupo y nombre, y envía por `mailto:`. `#grupos` queda solo informativo; el botón del hero lleva a `#contacto`; menú de tres enlaces. Specs, checks (`menu`, `planes`, `estructura`, `correo`, `enlaces`, `progreso`, `hero`) y contratos de `ah` actualizados.

- [x] 4.12 (2026-12-18) Correcciones de la revisión Rule of 5: el botón del hero entra en la primera pantalla de 360×740 (hero sin la frase que repite `#metodo`, datos y lede más chicos en móvil; check `hero-movil`); se retiran las condiciones del plan de 3 meses que no estaban en las revisiones (no devolución, recuperar faltas) y se agrega "Después del 6 de enero, escribime y te digo si hay lugar"; la Clínica de Obra pasa de `#contacto` a una pregunta del FAQ ("¿Hay algo 1:1?"); los dos formularios son diálogos con nombre (`role`, `aria-labelledby`), muestran el correo, enfocan el primer radio y un check verifica que sean iguales; comentarios HTML sobre los horarios escritos a mano; enlace "Saltar al contenido" (check `saltar`); menú de 12,8 px y 40 px de alto táctil.

- [x] 4.13 (2026-12-18) La Clínica de Obra 1:1 se describe al final de `#grupos` (`#clinica`, sin precio ni enlace de correo) y tiene su tarjeta en `#contacto` ($65.000 por sesión, enlace de correo); sale del FAQ.

- [x] 4.14 (2026-12-18) La IA se describe como herramienta (requisito "La IA es una herramienta, no una persona"): sin pronombres, roles humanos ni verbos de pensar o comunicar con la IA como sujeto, en `index.html`, `llms.txt`, el mensaje de WhatsApp y los posts; escenario `sin-personificar` (`scripts/visual/checks-voz.mjs`) con un corpus de frases que debe y no debe marcar (`scripts/visual/corpus-voz.mjs`)

## 5. Verificación (REFACTOR)
- [x] 5.1 `node scripts/check-visual.mjs` en verde; `npm run build`.
- [x] 5.2 Captura clara y oscura a 360 px y a escritorio; probar «Siguiente» del widget (manual) y anotarlo.
- [x] 5.3 `ah check --run-tests`; deploy a Pages y revisar que `fonts/` e `img/` cargan.
