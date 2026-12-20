- 2026-12-16T23:57:06Z [id:d74a42df5fad263f96c8c6471b8fc7035c5fdd3afddf126d58cf4cd6e691439b] (#resume-omb) Format: 1
  Timestamp: 2026-12-16T23:57Z
  Repo: github.com/Taller-de-Sasha/Taller-de-Sasha
  Branch: main
  HEAD: aa16ae8
  Session: 01a2810b-fce6-730e-8256-7fc19509c4b4
  Task: resume-omb — identidad visual del taller (OpenSpec identidad-visual-taller, epic Taller-de-Sasha-omb)
  Previous entry: none (superseded by 8ab19c1098ab076646d3d3ccd0685bb6d3da371509a5afb2b618801232f07cc0)
  
  Objective: darle personalidad al sitio (taller de carpintería + taller literario): madera→melamina, "Regla y Escuadra, no Serrucho y Martillo", solo grises (rampa michael), Plex Mono embebida, SVG/CSS, cita de Oyola.
  Phase: review/commit — implementación completa y verificada; falta publicar.
  State: sitio reescrito (index.html, styles.css, img/, fonts/, widget con teclado). Verificado: just ci → check-visual 17/17, ah check --run-tests 21 passed, build/tsc/sad/pretender limpios; capturas claro/oscuro y 360px en Chromium. Worktree limpio; 8 commits locales sin push.
  Exact next action: confirmar con Sasha el permiso/fuente de la cita de Oyola (ticket .11; versión completa ya en index.html, fallback: recortada con enlace); con su autorización explícita hacer git pull --rebase && git push (ticket .17), verificar fonts/ e img/ en https://taller.saxa.xyz/, luego openspec archive identidad-visual-taller (.18).
  Decisions/constraints: bio tercera; tres herramientas (regla/escuadra/lápiz); correo taller@saxa.xyz (no verificado que el buzón exista); #precio dentro de #grupos; Phorma fuera; sin fotos. Pretender ahora cyclomatic<=3, cognitive<=5, file<=500; sad exige headers /** */ y comentarios WHY:.
  Authorization limits: NO push ni deploy sin autorización explícita de Sasha.
  Validation: just ci → verde (último run aa16ae8).
  Blockers: .11 (humano), buzón taller@saxa.xyz sin confirmar.
  References: openspec/changes/identidad-visual-taller/{proposal,design,tasks}.md; scripts/check-visual.mjs; justfile (just serve).
- 2026-12-17T00:34:25Z [id:8ab19c1098ab076646d3d3ccd0685bb6d3da371509a5afb2b618801232f07cc0] (#resume-omb) Format: 1
  Timestamp: 2026-12-17T00:35Z
  Repo: github.com/Taller-de-Sasha/Taller-de-Sasha
  Branch: main
  HEAD: 37282a9 (pushed, origin/main = 37282a9)
  Session: unknown (continuation of 01a2810b via /renew)
  Task: resume-omb — sitio del taller (OpenSpec identidad-visual-taller, epic Taller-de-Sasha-omb)
  Previous entry: d74a42df5fad263f96c8c6471b8fc7035c5fdd3afddf126d58cf4cd6e691439b (superseded by f908926f27a522d9ec1f0c795695d8f4a3016c92e36365c7d9f7248977e8cb58)
  
  Objective: sitio estático del taller con identidad Regla y Escuadra; esta sesión: pulir copy y agregar oferta 1:1 y enlaces externos.
  Phase: commit/push hecho; verificación en vivo pendiente.
  State: publicado 37282a9 en main (Sasha autorizó commit+push). Cambios: Clínica de Obra 1:1 en #grupos (id #clinica; valor y horario "por correo", sin precio/seña/mínimo publicados); #sobre-mi "¿Quién coordina?" enlaza https://ak.saxa.xyz/; nueva #empresas (07) con https://phorma.sh/es/trainees.html (capacitación incl. IA + auditoría); precio $150.000 por mes POR PERSONA, cuatro encuentros por mes; seña $50.000 hasta miércoles 6 enero 2027 solo para grupos; copy recortado (sin nota duplicada de seña, sin "¿Dudas?"). WIDGET ELIMINADO: sin src/, build, package.json, tambor/esbuild, dist; workflow sin Node/build; site = HTML+CSS sin <script>. check-visual (16 escenarios) exige ids [metodo,encuentro,sobre-mi,grupos,preguntas,contacto,empresas], #precio y #clinica dentro de #grupos, sin <script>. Specs voz-y-metaforas e identidad-visual actualizados.
  Exact next action: verificar https://taller.saxa.xyz/ tras el deploy de Pages (primer deploy sin build; fonts/ e img/ deben servir); confirmar con Sasha permiso/fuente de la cita de Oyola (ticket .11) y que exista el buzón taller@saxa.xyz; luego openspec archive identidad-visual-taller (.18). Ticket .17 (push) ya cubierto por este push.
  Decisions/constraints: subagentes de revisión: reviewer (glm) falló por cuota 429, se usó agent task (sonnet-5-5). openspec: Clínica/enlaces/Phorma/empresas no tienen change propio; proposal.md aún lista "fuera de alcance" ya ajustado solo parcialmente (se quitó Phorma). Ideas no aplicadas: nav sin Sobre mí/Clínica/Empresas; typo "cordina" interpretado como "coordina". Worktree: .whisper/branches/main/notes.md modificado (no commiteado, no mío).
  Authorization limits: push ya autorizado para este commit; NO deploy/push adicional sin autorización.
  Validation: just ci verde tras la última edición (check-visual todo verde, ah check --run-tests 18 passed); sad check --all 0 hallazgos; pretender check no corrió (mode=tiered exige advisory_until en pretender.toml).
  Blockers: cita de Oyola (humano), buzón taller@saxa.xyz sin confirmar, pretender advisory lease.
  References: index.html; scripts/visual/checks-content.mjs; openspec/changes/identidad-visual-taller/{proposal,design,tasks}.md y specs/*/spec.md; .github/workflows/deploy-pages.yml; justfile. (supersedes d74a42df5fad263f96c8c6471b8fc7035c5fdd3afddf126d58cf4cd6e691439b)
- 2026-12-17T02:40:09Z [id:f908926f27a522d9ec1f0c795695d8f4a3016c92e36365c7d9f7248977e8cb58] (#resume-omb) Format: 1
  Timestamp: 2026-12-17T02:40Z
  Repo: github.com/Taller-de-Sasha/Taller-de-Sasha
  Branch: main
  HEAD: 6bd2cda (pushed, origin/main = 6bd2cda)
  Session: unknown (continuation via /renew)
  Task: resume-omb — sitio del taller (OpenSpec identidad-visual-taller, epic Taller-de-Sasha-omb)
  Previous entry: 8ab19c1098ab076646d3d3ccd0685bb6d3da371509a5afb2b618801232f07cc0 (superseded by 1d81ca8fce4df5cb8acc01ec6752fd06e9b1ae7c864f453598add28cd41ee857)
  
  Objective: sitio estático del taller; esta sesión: aplicar P0/P1 de la revisión de 7 evaluaciones de catitas.
  Phase: publicado y verificado en vivo.
  State: cita de Oyola eliminada (página, CSS, spec voz-y-metaforas, design/proposal/tasks, checks cita/movil, .espectacular); agregados hora de Argentina, pesos argentinos, enero de 2027, línea de pago/baja de la seña, 'No hace falta saber programar' en el hero y 'en qué grupo'. Deploy run 49961011844 verde; fonts/img/styles 200 en taller.saxa.xyz. omb.11 y omb.17 cerrados.
  Exact next action: Sasha apaga Email Address Obfuscation en Cloudflare (Taller-de-Sasha-b5l; verificar curl | grep -c email-protection = 0). Luego 4jl (refrescar fechas el 2027-01-07) y los HITL de contenido (ob1, 3n1, be8); omb.18 archiva el change con aprobación.
  Decisions/constraints: sin JS, sin raster, solo grises (specs); seña por transferencia, se descuenta del primer mes, saldo antes del primer encuentro, baja por correo; no inventar testimonios.
  Authorization limits: push autorizado para este lote; no archivar el change sin aprobación.
  Validation: just ci verde tras la última edición (12 escenarios + ah 16 passed); pre-push bd/ah/sad pasaron.
  Blockers: Cloudflare (humano), datos de contenido de Sasha.
  References: bd list --status open; index.html; scripts/visual/checks-content.mjs; openspec/changes/identidad-visual-taller/. (supersedes 8ab19c1098ab076646d3d3ccd0685bb6d3da371509a5afb2b618801232f07cc0)
- 2026-12-17T02:47:10Z [id:1d81ca8fce4df5cb8acc01ec6752fd06e9b1ae7c864f453598add28cd41ee857] (#resume-omb) Format: 1
  Timestamp: 2026-12-17T02:46Z
  Repo: github.com/Taller-de-Sasha/Taller-de-Sasha
  Branch: main
  HEAD: 983807f (pushed; origin/main = 983807f; tree clean)
  Session: unknown (continuation of the /renew session; evaluations of taller.saxa.xyz from catitas)
  Task: resume-omb — sitio del taller; aplicar la revisión de 7 evaluaciones de catitas
  Previous entry: f908926f27a522d9ec1f0c795695d8f4a3016c92e36365c7d9f7248977e8cb58
  
  Objective: mejorar taller.saxa.xyz con lo que coinciden las evaluaciones, bajo YAGNI y los specs (solo grises, sin JS, sin raster).
  Phase: publicado y verificado en vivo; quedan seguimientos.
  State: cita de Oyola eliminada (página, CSS, spec voz-y-metaforas, design/proposal/tasks, checks cita/movil, .espectacular). Agregados hora de Argentina, pesos argentinos, enero de 2027, pago/baja de la seña (transferencia, se descuenta, saldo antes del primer encuentro, baja por correo), "No hace falta saber programar" en el hero y "en qué grupo". Deploy runs 49961011844 y 49961233349 verdes; fonts/img/styles 200. omb.11 y omb.17 cerrados; tasks.md 5.3 tildada.
  Exact next action: Sasha apaga Email Address Obfuscation en Cloudflare (bd Taller-de-Sasha-b5l); verificar con `curl -s https://taller.saxa.xyz/ | grep -c email-protection` = 0. Luego bd ready / bd list --status open: 4jl (refrescar fechas y seña el 2027-01-07), ob1/3n1/be8 (HITL de contenido), sm1, 1d9, vws.
  Decisions/constraints: no inventar testimonios; WhatsApp solo como link-secundario (el hero admite un solo .cta); og:image PNG rompería el check raster; nav móvil sin fallo WCAG 2.5.8 (ergonomía).
  Authorization limits: push autorizado solo para este lote; omb.18 (archivar el change) y borrar .beads/hooks/*.backup (tracked) requieren aprobación explícita.
  Ticket ownership: sin claims en progreso en main; epic omb abierto con omb.18.
  Validation: just ci verde tras la última edición (12 escenarios + ah 16 passed); pre-push bd/ah/sad pasaron.
  Corpus: evaluaciones en ~/cotorreo — claude 5fe25f41, zai 19192844, gemini c_b5c4c08b, chatgpt 6b232e4e, qwen acf081f8, deepseek bf61a655, mistral e5febafb; grok 5c20d778 solo tiene el prompt. kimi/qwencloud/perplexity/meta sin sincronizar hoy.
  Blockers: Cloudflare (humano); datos de contenido de Sasha. (supersedes f908926f27a522d9ec1f0c795695d8f4a3016c92e36365c7d9f7248977e8cb58)
- 2026-12-17T09:28:24Z [id:e0d6f2249aa61d6944d4681a48044add61ca808b8a0e6a32facef15315ad5ccd] (#sitio-evaluacion) Format: 1
  Timestamp: 2026-12-17 (UTC)
  Repo: github.com/Taller-de-Sasha/Taller-de-Sasha · Branch: main · HEAD: 990ffef (pushed; origin/main = HEAD)
  Task: sitio-evaluacion — evaluación multi-rol del sitio y cambios simples de copy/CSS
  Previous entry: none
  
  Objective: evaluar contenido y estructura del sitio con 25 subagentes (roles distintos), filtrar contra el contrato de specs y aplicar los cambios simples y seguros.
  Phase: commit/push hecho. Evaluación + Rule of 5 + implementación completos.
  
  State:
  - Commits pusheados: d964693 (copy+head+checks-copy.mjs), 912a107 (CSS+checks-style.mjs), 990ffef (limpieza .ilus-regla + export tracker).
  - just ci verde tras el último edit (14 previos + 14 nuevos; ah check 16 passed). Verificado en navegador a 360 px y escritorio: sin desborde, .cota con margen.
  - Cerrado vws. Comentarios en 4jl (el escenario 'vencimiento' falla just ci después de 2027-01-06) y 1d9 (parcial; falta 320–340 px).
  - Sin tickets en progreso. Deploy de Pages disparado por el push; NO verificado que taller.saxa.xyz muestre los cambios.
  - Árbol: solo .whisper/branches/main/notes.md modificado (ajeno a esta tarea, preexistente).
  
  Next action: (1) verificar el deploy en https://taller.saxa.xyz/ (hero con línea de datos, canonical, 2) decidir con Sasha las decisiones HITL de abajo y abrir tickets bd para hallazgos sin cobertura.
  
  Decisiones y restricciones:
  - Contrato congelado (openspec identidad-visual): SIN JavaScript (no JSON-LD), SIN raster (no og:image), solo grises, ids de sección fijos, --faint debe existir. Cualquier propuesta debe pasar eso o cambiar el spec antes.
  - Revisión Rule of 5: el consenso de 25 roles es el mismo modelo con distintos prompts (no evidencia independiente); promedios no son métrica de mercado. Veredicto: NEEDS_REVISION de la síntesis, no del sitio.
  - Contraste --muted vs --bg-alt/--sel (4,15 / 3,44) choca con ramp.json compartida; no tocar sin decidir.
  - Push/deploy solo con autorización explícita.
  
  Sin ticket (a abrir): estructura de la sección Para empresas (hoy solo deriva a phorma.sh); reglas de seguridad/confidencialidad del grupo (grabación, lectura en voz alta, datos del empleador; solapa con sm1); condiciones legales/comerciales (CUIT, factura, botón de arrepentimiento Res. 424/2020 [INFERENCIA: aplicabilidad], baja); calendario real de 4 encuentros/mes (enero 2027 tiene 3+3, feriados 8/2 y 24/3, marzo 5 lunes) e indexación; serrucho (dientes fuera del viewBox); metáfora melamina vs IA; head SEO restante (title con palabras clave) y workflow de deploy que solo copia index.html/styles.css/CNAME/fonts/img.
  Tickets abiertos relacionados: b5l (ofuscación email Cloudflare), ob1, 3n1, 1d9, be8, sm1, 4jl.
  
  Decisiones HITL pendientes (de Sasha): clase de prueba o charla previa; precio/cupo estudiantes; precio Clínica 1:1; WhatsApp; plataforma de reunión/grabación/faltas; pago desde el exterior; datos del proveedor/baja.
  
  Validation: just ci verde después del último edit; deploy no verificado.
  Detalle de informes: agent://<id> de los 25 subagentes no persiste; síntesis en esta conversación solamente.
- 2026-12-17T11:42:46Z [id:840428357b9c3a7c59c9147865fdc13315086972e2dbaef109eae004c8135f9e] (#copy-voz-taller) Format: 1
  Timestamp: 2026-12-17T11:42:46Z
  Repo: github.com/Taller-de-Sasha/Taller-de-Sasha | Branch: main | HEAD: 8b4662f (pushed, origin/main == HEAD) | Session ID: unknown
  Task: reescritura del copy de index.html con la voz de Sasha + reestructura para conversión
  Previous entry: none
  
  Objective: landing "Taller de oficio con IA" en voz de Sasha (VOICE.md + charlas PyDay), pensada para conversión: persona = profesional (o curioso, "por gusto") que usa IA y a veces rehace lo que hizo mal; acción = mail de anotarse o charla opcional de 15 min.
  Phase: review/commit. Todo implementado, verificado y pusheado; revisión de consistencia/redundancia cerrada sección por sección.
  
  State (publicado):
  - Hero: h1 "Taller de oficio con IA", lema "Cambió el material. El oficio sigue." (reemplaza Regla y Escuadra), pregunta del problema, madera→melamina, nota "no es consultoría ni urgencia" -> #empresas.
  - #metodo Medir/Escuadrar/Anotar (tarjetas regla/escuadra/lápiz); #encuentro con ejemplo (analista+planilla); #sobre-mi informal (10 años, física, LinkedIn + charla PyDay t=1849); #grupos: $50.000 por encuentro, 4/mes = $200.000, enero 3 = $150.000, seña $50.000 hasta 2027-01-06, saldo $100.000, aviso si no llega a 3: lunes 11-ene, baja con aviso; Clínica 1:1 1 h $60.000; #programan (mié 19 hs, nuevo); FAQ 9 preguntas ordenadas por tema; #contacto ("Quiero anotarme" + charla 15 min, responde en 24 hs hábiles); #empresas con Phorma (capacitación/auditoría).
  - Spec voz-y-metaforas, proposal, tasks (4.6, 4.7), checks-content/copy y contratos ah (filtro-visible, charla-de-dudas) actualizados.
  
  Validation: `just check` todo en verde; `ah check --run-tests --changes identidad-visual-taller` 18 passed (corrido tras el último cambio de copy de precio; el reordenamiento del FAQ solo corrió just check). No verificado en navegador (layout hero con 3 ledes + nota, .actions centrado en #contacto, 360 px, modo oscuro).
  
  Next action: ninguna obligatoria. Opcional: abrir la página en claro/oscuro y 360 px; decidir pendientes de abajo.
  
  Decisions/constraints: sin typos en sitio público; quitado "hijo de carpintero"; credenciales solo LinkedIn + PyDay (sin nombrar empresas); charla 15 min opcional por mail; libre elección de grupo; vale "por gusto"; meses de 5 semanas = 4 encuentros; "queda como saldo a tu favor" es interpretación mía de "queda como saldo".
  Authorization: commit autónomo; push solo con ok explícito (concedido hasta 8b4662f). NUNCA incluir .whisper/branches/main/notes.md en commits (cambios ajenos).
  
  Unresolved: (1) IA como máquina pareja (melamina) vs "camina medio borracha" (escuadra), sin decidir; (2) qué semana se saltea en meses de 5; (3) PyDay sin ciudad (La Plata/Hurlingham); (4) seña 6-ene duplicada en #precio y #contacto, vence 2027-01-06 (check vencimiento, ticket 4jl); (5) aviso lunes 11-ene coincide con primer encuentro del lunes (dejado así). Sin ticket bd mirrored ni claims.
  Refs: openspec/changes/identidad-visual-taller/{proposal.md,tasks.md,specs/voz-y-metaforas/spec.md}; scripts/visual/checks-{content,copy}.mjs; .espectacular/changes/identidad-visual-taller/voz-y-metaforas/*.toml; ../../ak/uarup/VOICE.md.
- 2026-12-17T12:56:21Z [id:d3a52efa19df71988acb1ca90250d20a810d82c3f28df0d73069349ef41bbca6] (#copy-cta-taller) Format: 1
  Saved: 2026-12-17T12:56:08Z
  Repo: https://github.com/Taller-de-Sasha/Taller-de-Sasha.git
  Branch: main  HEAD: bc1b0d4 (pusheado; origin/main == HEAD)
  Session: 01a283d0-3d4a-703b-9e83-123755d1b079
  Task: copy-cta-taller
  Previous entry: none (otra sesión escribió copy-voz-taller; no la reemplaza)
  
  Objective: pasada de consistencia, claridad y CTA sobre index.html (taller.saxa.xyz) y aplicar recomendaciones de las revisiones de catitas del 2026-12-17.
  Phase: commit/deploy hecho. Sin trabajo en curso.
  
  Done (todo commiteado, pusheado y en vivo):
  - #encuentro sin "temas que el grupo solo no se daría"; #sobre-mi sin "adoctrino"; un solo nombre de acción "Pedir una charla de 15 min" (precio, FAQ, contacto); enlace "Ver grupos y horarios" al final de #encuentro; #programan sin repetición.
  - Saldo se paga tras confirmar el grupo (el aviso de "no se arma" sigue el lunes 11 de enero: decisión de Sasha, la gente se anota el fin de semana); baja "al menos 2 días antes del primer encuentro del mes siguiente".
  - "Se lee en voz alta" -> "se comparte"; la obra puede ser del trabajo o propia (hero, #encuentro con 2º ejemplo de las fotos inventado por mí, FAQ).
  - Clínica de Obra: $65.000 por sesión, semanal/quincenal/mensual; correo pregunta la frecuencia. Ticket 3n1 cerrado.
  - FAQ "¿Puedo anotarme desde otro país o en inglés?" con enlace en inglés (lang=en). Se movió desde #contacto porque no se encontraba.
  
  Decisions/constraints:
  - Voz de Sasha manda: no reemplazar frases de la regla/escuadra/lápiz por lenguaje "más cotidiano" (chatgpt lo sugirió; descartado). Título "Taller de oficio con IA" se queda. Sin rediseño visual.
  - No prometer sesiones en inglés ni precio en otra moneda: el FAQ solo abre la conversación.
  - Push/deploy solo con autorización explícita del usuario (ha dicho "commit and push" cada vez).
  
  Validation: `just check` verde tras la última edición; pre-push hooks (bd, ddl-ah-check, sad-check) verdes.
  Deploy: workflow deploy-pages falla a veces en deploy-pages@v4 con "Found 0 artifact(s)" (2 de las 5 corridas de hoy). NO usar `gh run rerun`: duplica el artefacto y falla. Usar `gh workflow run deploy-pages.yml`. Último run exitoso 50052119335; el sitio ya muestra el FAQ nuevo. Posible arreglo (no hecho): revisar upload-pages-artifact@v3 / deploy-pages@v4.
  
  Open / next (nada es de este hilo, sin claim):
  - b5l P1 HITL: apagar Email Address Obfuscation en Cloudflare (el sitio en vivo aún tiene 11 enlaces cdn-cgi/email-protection).
  - 1d9 P3: nav móvil, "Anotarme" cae solo en 2ª línea (claude y zai lo confirman).
  - ob1 P2 HITL: prueba social / obra de ejemplo. 4jl P2: vencimiento 2027-01-07 (seña hasta 6 de enero; el check `vencimiento` falla después).
  - sm1 P3: FAQ plataforma de reunión y qué pasa si faltás. be8 P3: canal de WhatsApp.
  - Sin revisar: conversación zai en catitas (299 KB, solo leí el cierre); grok sin respuesta.
  
  Worktree: .whisper/branches/main/notes.md modificado, no es mío; no se commitea acá.
  Ticket ownership: ningún ticket claimed en la rama main (bd list in_progress vacío).
  Exact next action: esperar instrucción; si Sasha quiere seguir, decidir entre 1d9 (CSS nav móvil) o sm1 (FAQ plataforma/faltas); b5l lo hace Sasha en el panel de Cloudflare.
- 2026-12-17T13:11:04Z [id:702a66d64eed3a3c6f41d4dcf6f190a23f794d2dc533a75d7fdcd716a6b7dae7] (#marca-taller) Format: 1
  Saved: 2026-12-17T13:11:04Z
  Repo: github.com/Taller-de-Sasha/Taller-de-Sasha · Branch: main · HEAD: ef068b4 (pushed, origin/main = HEAD) · Session: unknown
  Task: marca del taller (logo + favicon). No bd ticket (not claimed; related epic Taller-de-Sasha-omb identidad visual).
  
  Objective: logo de banco de carpintero con el estilo del sitio, usado en header y como favicon.
  Phase: commit/push done; Rule-of-5 review applied and all 7 findings fixed.
  State: img/logo.svg (currentColor, trazo 3, máscara .ilus-logo en .brand a 4rem); img/favicon.svg (baldosa 64x64, fondo #070707, banco #F5F5F5, colores de scripts/ramp.json, sin prefers-color-scheme); favicon.ico raíz (16/32/48, respaldo Safari<26) copiado en deploy-pages.yml; escenario nuevo `marca` en scripts/visual/checks-marca.mjs. just ci verde (18 escenarios + ah 18 passed) antes del commit.
  Next action: ver que el deploy de Pages haya terminado bien (no verificado; hay nota previa de deploy intermitente) y mirar el favicon y el header en el sitio vivo. Luego seguir con tickets abiertos (bd ready: b5l Cloudflare obfuscation, 4jl vencimiento 2027-01-07, ob1 prueba social, 1d9 nav móvil).
  Decisions/constraints: favicon.ico es raster pero no lo referencia index.html/styles.css (check raster verde; spec dice página sin raster) — si se prefiere pureza, borrarlo y aceptar 404 en Safari viejo. Logo y favicon son dos dibujos distintos; sin check que compare formas, solo comentarios de sincronía. Push solo con autorización explícita (CLAUDE.md).
  Validation: just ci verde post-último edit; header no revisado en navegador con trazo 3 ni favicon en pestaña real.
  Unresolved: sampled severity checks de TypeSafe quedaron REVIEW_REQUIRED (CORR-001 conf 0.64, EDGE-001 downgrade conf 0.14) — rediseño posterior los atiende; sin re-verificar.
  Unrelated: .whisper/branches/main/notes.md modificado sin commitear (no mío).
  Previous entry: none
- 2026-12-17T15:23:12Z [id:c18477b6f159614d9b6ff35b8627ee8697527fbaab486da41fd9c9f85c7ad38c] (#feedback-sitio) Format: 1
  Saved: 2026-12-17T15:22Z
  Repo: https://github.com/Taller-de-Sasha/Taller-de-Sasha.git  Branch: main  HEAD: 8fd4489
  Session: unknown
  Task: aplicar feedback de visitantes (Franco, Agus Blacker, José, Agustín Corbat) al sitio taller.saxa.xyz
  Previous entry: none
  
  Objective: ordenar el feedback en recomendaciones R1-R8 (pain + dónde más aparece en la página), decidir una por una e implementarlas.
  
  Phase: review/commit terminado; todo pusheado y desplegado.
  
  State (live en https://taller.saxa.xyz, HEAD 8fd4489):
  - R1 hero sin melamina (ejemplos planilla/prompt/script, 3 prácticas en llano, lema intacto); R2 sello "no hace falta programar" + "Mié 19 hs (para quienes programan)" + "Por videollamada".
  - R3 FAQ <details> (sin JS), primera abierta, preguntas de venta primero.
  - R4 fondo = solo cuadrícula (veta ELIMINADA por pedido); sellos NN/08 -> rectángulo 2x4 (.progreso, --n por sección, --c: 0.6rem); #contacto invertido; condiciones en caja.
  - R5 credencial: hero (.coordina) y #sobre-mi: física UBA + 10 años en software para sistemas financieros y científicos de I+D.
  - R7 opción A: selector de audiencia en hero + "Programadores" y "FAQ" en el nav (6 links entran en 1 línea desde 360px; a 320px envuelve).
  - Pago: seña $50.000 al confirmar grupo (>=3 personas), saldo $100.000 después del 1er encuentro, seña NO se devuelve si no seguís; sin fecha de aviso ("antes del primer encuentro"); inscripción hasta 6-ene-2027 (<time datetime>).
  - Deploy: Cloudflare cacheaba CSS/SVG 4 h -> workflow ahora versiona con ?v=<sha8> (commit 8fd4489).
  
  Decisions/constraints: R6 (foto) DIFERIDA (bd Taller-de-Sasha-0qw; spec prohíbe raster/fotos). R8 (paquetes 10/20 clases) para después de enero (bd Taller-de-Sasha-l5n, defer 2027-02-01). F4: se mantiene un botón por grupo. Sitio sin JS (check lo exige). Push solo con autorización explícita (hoy autorizado por el usuario en cada caso).
  
  Validation (después del último cambio): node scripts/check-visual.mjs verde; ah check --run-tests --changes identidad-visual-taller = 22 passed, 0 findings; verificación visual en Chromium (claro/oscuro, 360-430px); live: CSS sin veta, con .progreso.
  
  Open / unresolved:
  - deploy-pages falla intermitente (Multiple/No artifacts "github-pages"; 3 veces hoy, no por el contenido); remedio: gh workflow run deploy-pages --ref main. Pendiente decidir reintento en el workflow.
  - Nav a 320px pasa a 2 líneas; texto 0.64rem a 360px (chico).
  - Sin resolver: fecha concreta del aviso de grupo; calendario real de 4 encuentros/mes (enero 3+3); "no hace falta programar" aparece 6 veces.
  - Árbol: solo .whisper/branches/main/notes.md modificado (lo cambia turu, no se commiteó).
  
  Next action: esperar nuevo feedback; si pide, discutir R6 (levantar spec raster o usar SVG) o reintento automático del deploy.
  Claims: ninguno en progreso (bd list --status in_progress vacío).
- 2026-12-17T15:37:30Z [id:73d33b48940dcf8c2aa2327c3379717df6ce60e20539e6e9904084e76c447a30] (#copy-metafora-precio) Format: 1
  Timestamp: 2026-12-17T15:40Z
  Repo: github.com/Taller-de-Sasha/Taller-de-Sasha | Branch: main | HEAD: 8a7e3b6 (2 commits local, NOT pushed) | Session ID: unknown
  Task: aclarar index.html (metafora madera→melamina, CTA de charla, pago por mes)
  Previous entry: none
  
  Objective: extraer la metafora madera/melamina de la charla PyDay La Plata 2026 y hacer index.html mas claro.
  Phase: commit hecho; falta push (requiere autorizacion explicita de Sasha, regla del repo).
  
  State (all committed):
  - 77c454f copy(metodo): intro de #metodo nombra que era manual (planilla, script), melamina = "cortado a pedido", no "pareja" (contradecia la tarjeta escuadra: "la IA cambia cada vez"). Se quito "decidir que queres construir". Rule-of-5 aplicada antes (CORR-001, CLAR-001, CLAR-002 resueltos).
  - 8a7e3b6 copy(sitio): 3 enlaces de charla dicen para que (resolver dudas / ver si es para vos / Tengo dudas); hero "$200.000 por mes (4 encuentros de $50.000)"; #precio abre con "Se paga por mes".
  
  Decisions/constraints:
  - Asunto del mailto "Quiero una charla de 15 min" NO se toco: lo exigen scripts/visual/checks-copy.mjs (CHARLA) y spec voz-y-metaforas. Cambiarlo = editar check + spec.
  - Hero no puede explicar la metafora (spec); #metodo debe contener "si medis mal" (escenario encuentro); hero debe contener "$50.000".
  - Hero dice $200.000/mes pero enero cuesta $150.000 (3 encuentros): la aclaracion esta solo en #precio.
  
  Validation: `just ci` (check + ah) verde tras la ultima edicion: todos los escenarios ok, ah 22 passed, 0 findings.
  
  Open / unresolved:
  - CLAR-003 (LOW, no pedido): epigrafe madera "Lento, pero ves cada paso" no esta en la charla.
  - La pagina no define cuando se pagan los meses 2+ (solo sena $50.000, saldo del 1er mes, baja con 2 dias de aviso); falta ese dato de Sasha.
  - .whisper/branches/main/notes.md modificado en el worktree (+156 -1), no es de este trabajo: al commitear usar commit.draft() + d.only("index.html").
  - Ideas de la charla no usadas: plastico descartable, reinvertir tiempo ahorrado en calidad, test de amnesia (requieren ajustar spec voz-y-metaforas).
  
  Next action: pedir a Sasha autorizacion para `git pull --rebase && git push`; luego decidir CLAR-003 y fecha de pago mensual.
- 2026-12-17T18:16:37Z [id:8a43caf50eb7f5700481890fcff0c74b3feb2185a1a8b1ce37f8570d7e6b7574] (#copy-revision-cruzada) Format: 1
  Timestamp: 2026-12-17T18:16Z
  Repo: github.com/Taller-de-Sasha/Taller-de-Sasha | Branch: main | HEAD: 68fff3f (2 commits local, NOT pushed: 37b725f, 68fff3f; origin/main == 560cdd4) | Session ID: unknown
  Task: revisión cruzada de consistencia/claridad de index.html con subagentes + transcripciones PyDay; deploy; logo de perfil
  Previous entry: none
  
  Objective: revisar index.html (subagentes ciegos por sección, Rule of 5 + TypeSafe sobre mis propias propuestas), aplicar mejoras de copy con ejemplos de la charla, arreglar deploy, crear logo redondo de perfil.
  Phase: commit hecho; falta push de 2 commits (logo). Sin trabajo en curso.
  
  State (todo en vivo salvo el logo):
  - 7ddd6ff enero/pago/faltas/LinkedIn; 54ce658 tarjetas regla/escuadra/lápiz explicadas con ejemplos (planilla; correo-plantilla; lápiz atado a la plantilla); 3b0e4fd credencial ("cada error costaba mucha plata"), qué traer, FAQ "¿Qué datos puedo traer?", programadores con ejemplos, Phorma = "la consultora que creé", enlace "PyDay Hurlingham 2026"; 536d7d2 "La idea no es producir más con IA, sino hacer cosas buenas" (hero + #metodo).
  - 560cdd4 deploy: acciones a checkout v7 / configure-pages v6 / upload-pages-artifact v5 / deploy-pages v5 y jobs build+deploy separados (fallaba "Found 0 artifact(s)"; rerun del mismo run duplica artefactos). Un deploy OK; no demuestra que la intermitencia se resolvió.
  - perfil/logo-perfil.{svg,png}: logo completo, trazo 6, ~80% del ancho, círculo #070707, PNG 1024 transparente. Fuera de img/ a propósito (sitio sin raster).
  
  Decisions/constraints:
  - Faltas con aviso 24 hs: "se descuenta del mes siguiente" (decisión de Sasha). Pago por transferencia, datos por correo al confirmar grupo. Se quitó LinkedIn ("No estoy en redes" se mantiene).
  - Voz de Sasha manda: no cotidianizar regla/escuadra/lápiz. Checks fijan cadenas (hero-datos, "un prompt", "si medís mal", "no llega a 3 personas" una vez, asunto de la charla). Cerámica/taza solo en #grupos.
  - Push solo con autorización explícita; notes.md NUNCA en commits (usar commit.draft + only/take; binarios requieren take()).
  
  Validation: just ci verde tras el último cambio de index.html (22 passed, 0 findings); deploy 50121452247 OK y sitio en vivo con el texto nuevo. Logo: verificado visual a 400 y 48 px; just ci no corrido tras añadir perfil/ (no referenciado por la página).
  
  Open / unresolved:
  - Cuándo se pagan los meses 2+; qué pasa si se falta sin avisar; si alcanza una cuenta gratuita de IA (dato de Sasha).
  - Hero $200.000/mes vs enero $150.000: aclarado con nota en hero (Enero tiene 3 encuentros).
  - Sin verificar: que el minuto 31 del enlace PyDay sea donde empieza la charla; tensión melamina "pareja" vs escuadra "borracha" (no tocada).
  - Ideas de la charla sin usar (requieren ajustar spec voz-y-metaforas): plástico descartable, test de amnesia.
  - Versión cuadrada del logo de perfil (fondo lleno) si alguna plataforma no admite transparencia.
  
  Next action: pedir autorización de Sasha y `git pull --rebase && git push` (2 commits del logo).
  Refs: index.html; .github/workflows/deploy-pages.yml; perfil/; scripts/visual/checks-{copy,content}.mjs; openspec/changes/identidad-visual-taller/specs/voz-y-metaforas/spec.md; ~/Downloads/{after-chatbon,transcript_pyday_la_plata_2026}.txt.
- 2026-12-17T20:07:02Z [id:c02674d53cc2e3b11fff8d7bafd604a9ce3ac9f3fb56dfceb82bc8aac6e1b64a] (#faq-feedback) Format: 1
  Timestamp: 2026-12-17T20:06:51Z
  Repo: github.com/Taller-de-Sasha/Taller-de-Sasha
  Branch: main
  HEAD: d5e171fe25
  Session: unknown
  Task: faq-feedback
  Previous entry: none
  
  Objective: aplicar el feedback de Sasha sobre la sección FAQ (#preguntas) de index.html, una pregunta por vez.
  Phase: review/commit (iterativo).
  
  State:
  - Commit d5e171fe25 ya aplicado:
  - "¿Para quién no es?": ejemplo mínimo (sistema de facturación que se cae) + enlace mailto "pedí una charla de 15 min" + "y lo conversamos".
  - "¿Necesito una IA en particular?": "Usá cualquiera… web o app… te oriento a elegir".
  - Worktree: solo quedan cambios ajenos en .whisper/ (no son de esta tarea; no commitear).
  - bd: sin tickets in_progress en esta rama; nada que liberar.
  
  Next action: esperar el resto del feedback de FAQ que Sasha va a pasar; aplicarlo en index.html (details dentro de #preguntas, ~líneas 295-380).
  
  Constraints / decisions:
  - Voseo rioplatense, tono llano ("lo conversamos", no anglicismos tipo "te soy honesto").
  - El mailto de la charla de 15 min se reutiliza idéntico al de "¿Cómo sé si es para mí?".
  - scripts/visual/checks-copy.mjs exige el summary "¿Para quién no es?" en #preguntas; spec voz-y-metaforas lo cubre. No renombrar sin actualizar check y spec.
  - Commit con eval `commit` namespace (d.only("index.html")), nunca git add/commit directo. Push no autorizado.
  
  Validation: `just check` (node scripts/check-visual.mjs) → todo en verde tras la última edición.
  Blockers: ninguno.
- 2026-12-18T16:14:29Z [id:61ffe0b0da04003b8297d494bd29e17c5e814de299765138fefb297b17f17a6e] (#blog-taller) Format: 1
  Saved: 2026-12-18T16:14:17Z
  Repo: github.com/Taller-de-Sasha/Taller-de-Sasha
  Branch: main
  HEAD: f8a620bfde65c04193dbfd39b880ce4f20c145f0 (pushed; origin/main == HEAD)
  Session: unknown
  Task: blog-taller — blog estático por slug desde Markdown + endurecimiento
  Previous entry: none
  
  Objective: blog simple para el sitio estático (una página por slug, desde posts/*.md), luego revisarlo y endurecerlo.
  Phase: commit/push done. Nothing in progress.
  
  State (all pushed, deploy run 50335403907 green, /, /blog/, feed.xml, llms.txt, post URL = 200):
  - Blog: scripts/build-blog.mjs + scripts/blog/{markdown,post,pages,feed,llms}.mjs; output blog/ is git-ignored; `just blog|new <slug>|serve`.
  - Gates: `just ci` = blog check props shell ah. `just lint` = typos + vale + shell.
  - Hegel props (tests/blog.props.test.ts, vitest) + Bombadil (`just fuzz`, bombadil/specification.ts); check-visual scenarios blog-* and shell-*.
  - Deploy workflow now runs blog-* scenarios + vitest before building (Node 24).
  - Shellcheck gate: scripts/check-shell.sh (+ lefthook pre-commit `shellcheck`, uses --staged = index copy). Covers *.sh, justfile shebang recipes ({{x}} -> unquoted $JUST_VALUE), workflow run: via actionlint. Needs shellcheck, jq, just, actionlint (exit 2 if missing). Non-shebang recipes out of scope on purpose.
  - Two Rule-of-5 reviews + one on the shell gate: all findings fixed (last commit f8a620b).
  
  Decisions/constraints:
  - Blog lives in this repo; no npm for the site itself (npm only for dev tooling); root llms.txt is static.
  - CI deploy gates only blog-* + props: the identity check `vencimiento` fails after the sign-up deadline and would block unrelated deploys.
  - Commit only via eval `commit` namespace; never commit .whisper/branches/main/notes.md or .whisper/env.md (not mine, were already modified).
  - Push needs explicit authorization each time (given this time).
  
  Validation after last edit: just lint, pretender gate, just ci green; deploy green remotely.
  
  Not done / open:
  - Session close protocol not run: `bd export -o .beads/issues.jsonl` + commit, `wai close`. No bd ticket tracked this work; no in-progress claims on main.
  - shell-* scenarios and `just ci` need shellcheck/jq/just/actionlint installed (dev machine only; deploy does not run them).
  - Only one post exists (posts/como-funciona-este-blog.md).
  
  Next action: `wai close` (and bd export if the user wants the tracker committed); otherwise write more posts with `just new <slug>`.
- 2026-12-18T18:28:56Z [id:f0f6a2ade01d6d8adeb6f84df037104a3aca66025f96ee48cca42c33664dac84] (#revision-taller-estructura) Format: 1
  Timestamp: 2026-12-18T18:30:00Z
  Repo: github.com/Taller-de-Sasha/Taller-de-Sasha
  Branch: main
  HEAD: d3846b6 (pushed; origin/main = HEAD)
  Session ID: unknown
  Task: aplicar REVISION-frases.md y REVISION-taller.md al sitio taller.saxa.xyz + pedidos posteriores
  Previous entry: none
  
  Objective: sitio estático (sin JS) con un solo lugar para actuar. Hecho y publicado: Hemingway, estructura de 8 bloques, voz sin personificar la IA, "Precio y anotarme" (#contacto, fondo invertido) con tarjetas 1 mes ($200.000), plan 3 meses ($500.000, 12 encuentros, 14 semanas) y Clínica de Obra 1:1 ($65.000), cada plan abre un popover (sin JS) con formulario mailto; #grupos informativo (incluye descripción de la Clínica); Rule of 5 aplicada y corregida.
  Phase: commit/push completo. Verificado: just ci verde (ah check 26/26), just lint ok.
  
  Next action: decisiones del dueño aún pendientes:
  - Política de ingreso después del 6 de enero (hoy: "escribime y te digo si hay lugar", redacción mía).
  - Condiciones del plan de 3 meses: retiré no devolución y recuperar faltas (las había inventado); agregar solo si las aprueba.
  - Fecha "7 de enero" de confirmación: omitida.
  - "IA" -> "automatización probabilística" y "prompt" -> "texto de entrada": sin decidir (no aplicado).
  Luego: pruebas manuales de REVISION-taller §10.4 (teclado completo, zoom 200%, lector de pantalla, celular real), PageSpeed, probar el popover en Firefox<125/Safari<17 (fallback sin soporte, UNVERIFIED), probar el mailto del formulario en un cliente de correo real (en Chromium el URL sale con asunto+cuerpo; no se abrió un cliente). Revisar taller.saxa.xyz tras el deploy.
  
  Constraints: TDD/Tidy First, YAGNI, sin JavaScript, paleta en grises, español con voseo, pretender (ciclomática<=3, cognitiva<=5). Commits con eval commit.draft(); push solo con autorización explícita (ya dada para d3846b6).
  Refs: openspec/changes/identidad-visual-taller/{tasks.md 4.10-4.13,specs/}; scripts/visual/checks-{content,copy,style}.mjs; .espectacular/changes/identidad-visual-taller/. Artefactos de revisión en catitas data/raw/_conversations/claude/5fe25f41-.../artifacts/.
  Known: typos marcaba "clientes" en index.html (preexistente, fuera de just lint). Hero bottom del botón a 360x740 = 719px; a 360x640 no entra.
- 2026-12-18T19:20:24Z [id:f4dfb3c3964202e684674e46cfc0e5d8b1bb204eec22acf614d57c74cd47ac3c] (#flyer-whatsapp) Format: 1
  Saved: 2026-12-18T19:20:24Z
  Repo: github.com/Taller-de-Sasha/Taller-de-Sasha
  Branch: main
  HEAD: 7ae0cd2 (pushed; origin/main == HEAD)
  Session: unknown
  Task: flyer-whatsapp — flyer SVG/PNG + mensaje para promocionar el taller por WhatsApp
  Previous entry: none
  Status: done, commiteado y pusheado (7ae0cd2). Rule of 5 aplicado (2 HIGH verificados con TypeSafe) y los 8 hallazgos arreglados.
  Done:
  - flyer/flyer.svg (1080x1350, fuentes embebidas base64), flyer/flyer.png (just flyer, Chrome de ~/.cache/ms-playwright), flyer/mensaje-whatsapp.txt
  - just flyer-check (en just ci): 8 valores ($200.000, $150.000, $500.000, 6/11/13 de enero, mails) deben estar en index.html, flyer.svg (sin la línea <desc>) y el mensaje
  Decisions:
  - Enero cuesta $150.000 (3 encuentros): va en flyer y mensaje; lunes arranca el 11, miércoles el 13
  - "No hace falta programar" en el flyer; sin número de WhatsApp ni QR porque no está en el repo
  - Texto mínimo 26 px (en el chat ~9 px): más chico que eso no se lee; para más hay que sacar contenido
  Next:
  - Si cambian horarios/precios/fechas en index.html: actualizar flyer.svg y mensaje, correr just flyer y just flyer-check
  - Opcional: agregar QR o wa.me si Sasha pasa su número
  - Pendiente de proceso: bd export y wai close (no hechos)
  Unrelated: .whisper/branches/main/notes.md modificado por otros, sin commitear
- 2026-12-19T15:32:35Z [id:5f8ffa9f45cf17976909c29d7273ece048789a6e4a547c9cbd38d1ba767e135b] (#blog-taller) Format: 1
  Timestamp: 2026-12-19T15:32:35Z
  Repo: github.com/Taller-de-Sasha/Taller-de-Sasha
  Branch: main
  HEAD: 9b102f8 (local, 1 commit ahead of origin/main: 9b102f8)
  Task: blog-taller (post de motivación + revisión multi-agente)
  Previous entry: none (no supersede)
  
  Objective: publicar y enlazar el post "Por qué armé este taller".
  Phase: commit. El post está EN LÍNEA (push de 50e7ea4 hecho y desplegado; /blog/por-que-arme-este-taller/ da 200).
  State:
  - Sin draft, fecha 2026-12-19, sin títulos (texto corrido), ~470 palabras.
  - 9b102f8 (NO pusheado): enlace en index.html:163-165 "Acá cuento por qué lo armé" junto a "El taller es el método que fui armando para usarla bien".
  - Revisión multi-agente + Rule of 5 aplicada: build (orden estable, slugError compartido con just new), regla sin-personificar ampliada (scripts/visual/corpus-voz.mjs, 20 deben marcarse / 12 no), flyer corregido, post corregido.
  Exact next action: pedir/recibir OK y hacer git pull --rebase && git push para desplegar 9b102f8.
  Constraints: push solo con autorización explícita del usuario. Commits solo vía eval commit namespace. NUNCA commitear .whisper/branches/main/notes.md (modificado por otro). Voz: voseo, la IA es herramienta, sin pronombres ni verbos humanos.
  Open decisions (usuario): posts/como-funciona-este-blog.md sigue draft:true y su URL da 404 en producción; la frase del enlace "Acá cuento por qué lo armé" es mía.
  Not applied (faltan datos del usuario): origen del nombre JAMS, contexto de estudios de grabación (Prince), enganche privado→grupal, humor de la charla; "prompt" en landing y 1ª mención "inteligencia artificial (IA)" fuera del post.
  Validation: just lint 0 warnings; just ci verde (check-visual completo, vitest 4/4, ah check 27/27) tras el último cambio. Auditoría anti-slop no re-corrida sobre la versión final.
  bd: tickets del bloque cerrados; no se exportó .beads/issues.jsonl ni se corrió wai close.
