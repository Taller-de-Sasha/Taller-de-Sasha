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
  Previous entry: d74a42df5fad263f96c8c6471b8fc7035c5fdd3afddf126d58cf4cd6e691439b
  
  Objective: sitio estático del taller con identidad Regla y Escuadra; esta sesión: pulir copy y agregar oferta 1:1 y enlaces externos.
  Phase: commit/push hecho; verificación en vivo pendiente.
  State: publicado 37282a9 en main (Sasha autorizó commit+push). Cambios: Clínica de Obra 1:1 en #grupos (id #clinica; valor y horario "por correo", sin precio/seña/mínimo publicados); #sobre-mi "¿Quién coordina?" enlaza https://ak.saxa.xyz/; nueva #empresas (07) con https://phorma.sh/es/trainees.html (capacitación incl. IA + auditoría); precio $150.000 por mes POR PERSONA, cuatro encuentros por mes; seña $50.000 hasta miércoles 6 enero 2027 solo para grupos; copy recortado (sin nota duplicada de seña, sin "¿Dudas?"). WIDGET ELIMINADO: sin src/, build, package.json, tambor/esbuild, dist; workflow sin Node/build; site = HTML+CSS sin <script>. check-visual (16 escenarios) exige ids [metodo,encuentro,sobre-mi,grupos,preguntas,contacto,empresas], #precio y #clinica dentro de #grupos, sin <script>. Specs voz-y-metaforas e identidad-visual actualizados.
  Exact next action: verificar https://taller.saxa.xyz/ tras el deploy de Pages (primer deploy sin build; fonts/ e img/ deben servir); confirmar con Sasha permiso/fuente de la cita de Oyola (ticket .11) y que exista el buzón taller@saxa.xyz; luego openspec archive identidad-visual-taller (.18). Ticket .17 (push) ya cubierto por este push.
  Decisions/constraints: subagentes de revisión: reviewer (glm) falló por cuota 429, se usó agent task (sonnet-5-5). openspec: Clínica/enlaces/Phorma/empresas no tienen change propio; proposal.md aún lista "fuera de alcance" ya ajustado solo parcialmente (se quitó Phorma). Ideas no aplicadas: nav sin Sobre mí/Clínica/Empresas; typo "cordina" interpretado como "coordina". Worktree: .whisper/branches/main/notes.md modificado (no commiteado, no mío).
  Authorization limits: push ya autorizado para este commit; NO deploy/push adicional sin autorización.
  Validation: just ci verde tras la última edición (check-visual todo verde, ah check --run-tests 18 passed); sad check --all 0 hallazgos; pretender check no corrió (mode=tiered exige advisory_until en pretender.toml).
  Blockers: cita de Oyola (humano), buzón taller@saxa.xyz sin confirmar, pretender advisory lease.
  References: index.html; scripts/visual/checks-content.mjs; openspec/changes/identidad-visual-taller/{proposal,design,tasks}.md y specs/*/spec.md; .github/workflows/deploy-pages.yml; justfile. (supersedes d74a42df5fad263f96c8c6471b8fc7035c5fdd3afddf126d58cf4cd6e691439b)
