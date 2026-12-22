<!-- TURU:START -->
# Whisper knowledge workspace (managed by turu — regenerate with `turu sync`)

- Workspace root: `/var/home/sasha/.whisper`
- Repo key: `github.com/Taller-de-Sasha/Taller-de-Sasha` · Branch slug: `main` · Worktree slot: `.git`
- Deterministic routing (resolve, never guess):
- global → `/var/home/sasha/.whisper/rules.md`
- repo → `/var/home/sasha/para/areas/dev/gh/tds/Taller-de-Sasha/.whisper/env.md`
- branch → `/var/home/sasha/para/areas/dev/gh/tds/Taller-de-Sasha/.whisper/branches/main/notes.md`
- worktree → `/var/home/sasha/.whisper/repos/github.com/Taller-de-Sasha/Taller-de-Sasha/worktrees/.git/env.md`
  - append/resolve default: repo → `/var/home/sasha/para/areas/dev/gh/tds/Taller-de-Sasha/.whisper/env.md`, branch → `/var/home/sasha/para/areas/dev/gh/tds/Taller-de-Sasha/.whisper/branches/main/notes.md`
  - `--global` escape hatch: repo → `/var/home/sasha/.whisper/repos/github.com/Taller-de-Sasha/Taller-de-Sasha/env.md`, branch → `/var/home/sasha/.whisper/repos/github.com/Taller-de-Sasha/Taller-de-Sasha/branches/main/notes.md`
  - `--private` zone (never pushed): repo → `/var/home/sasha/para/areas/dev/gh/tds/Taller-de-Sasha/.whisper/private/env.md`, branch → `/var/home/sasha/para/areas/dev/gh/tds/Taller-de-Sasha/.whisper/private/branches/main/notes.md`
- Commands: `turu resolve <scope>` · `turu append <scope> [--global] --text ... [--topic k] [--supersedes id]` · `turu recall <scope> [--topic k] [--budget bytes]` · `turu distill <scope> --begin|--commit` · `turu bundle pack|unpack` · `turu status` · `turu doctor` · `turu feedback <kind>`
- JSON is stdout-only: never merge stderr into `--json` stdout (no `2>&1`); human/error lines go to stderr, so `turu x --json | python3 -c json.load` is safe
- --supersedes targets a live in-scope entry id (from `turu recall <scope> --json`); already-superseded or foreign ids error with the scope's live-id hints

<!-- TURU:END -->


<!-- ah:managed:start -->
## espectacular

Run `ah check` to verify spec-test correspondence before committing.

- `ah check` — validate all deployed specs
- `ah check --changes <name>` — validate with a change overlay
- `ah init` — set up or refresh espectacular project files
- `ah doctor` — diagnose setup issues
- `ah explain <topic>` — playbook guidance for finding kinds and suggested actions
- `ah doctor --enable <adapter>` — write adapter config into .espectacular/config.toml
- `ah signals` — emit dont drift signals
<!-- ah:managed:end -->

<!-- DONT:START -->
# DONT MANAGED BLOCK — DO NOT EDIT

This project uses `dont` for grounded-claim workflow.

At session start run `dont prime --json`.

Canonical agent instructions: `.dont/AGENTS.md`.

Edits inside this managed block will be overwritten by `dont doctor --fix`.
<!-- DONT:END -->

<!-- WAI:START --># Workflow Tools

This project uses **wai** to track the *why* behind decisions — research,
reasoning, and design choices that shaped the code. Run `wai status` first
to orient yourself.

Detected workflow tools:
- **wai** — research, reasoning, and design decisions
- **beads** — issue tracking (tasks, bugs, dependencies). CLI command: **`bd`** (not `beads`)
- **openspec** — specifications and change proposals (see `openspec/config.yaml` and the `openspec-*` skills in `.agents/skills/`)

> **CRITICAL**: Apply TDD and Tidy First throughout — not just when writing code:
> - **Planning/task creation**: each ticket should map to a red→green→refactor cycle; refactoring tasks must be separate tickets from feature tasks.
> - **Design**: define the test shape (inputs/outputs) before designing the implementation.
> - **Implementation**: write the failing test first, then make it pass, then tidy in a separate commit.

> **When beginning research or creating a ticket**: run `wai search "<topic>"` to check for existing patterns before writing new content.

## Quick Start

1. `wai sync` — ensure agent tools are projected
2. `wai status` — see active projects, phase, and suggestions
3. `bd ready` — find available work items

When context reaches ~40%: stop and tell the user — responses degrade past
this point. Recommend `wai close` then `/clear` to resume cleanly.
Do NOT skip `wai close` — it enables resume detection.

## Autonomous Work Policy

Proceed without routine confirmation when the next step is clear.
Do not ask to continue, fix, or commit — just do it.

**Stop and ask** only when:
- Conflicting requirements or ambiguous intent
- Destructive actions (data loss, force-push, drop table)
- Credentials, secrets, or external services not yet authorized
- Unresolved test failures after two attempts
- Push, deploy, or release — always get explicit authorization
- Context approaching 40% — recommend `wai close` then `/clear`

## Detailed Instructions

Full workflow reference — session lifecycle, capturing work, command cheat
sheets, cross-tool sync, and PARA structure — lives in **`.wai/AGENTS.md`**.
Read it at the start of your first session or when you need detailed guidance.

Keep this managed block so `wai init` can refresh the instructions.


<!-- provenance: generator=wai version=0.13.0 source=WAI sha=c2520444 -->
<!-- WAI:END -->





<!-- WAI:REFLECT:REF:START -->
## Accumulated Project Patterns

Project-specific conventions, gotchas, and architecture notes live in
`.wai/resources/reflections/`. Run `wai search "<topic>"` to retrieve relevant
context before starting research or creating tickets.

> **Before research or ticket creation**: always run `wai search "<topic>"` to
> check for known patterns. Do not rediscover what is already documented.


<!-- provenance: generator=wai version=0.13.0 source=WAI:REFLECT:REF sha=73879972 -->
<!-- WAI:REFLECT:REF:END -->

## Voice: AI is a tool, not a person

Source: Bender & Inie, [How to talk about "AI" without adding to the anthropomorphization](https://buttondown.com/maiht3k/archive/how-to-talk-about-ai-without-adding-to-the/).
Applies to all public copy: `index.html`, `llms.txt`, `flyer/mensaje-whatsapp.txt`, `flyer/mensaje-linkedin.txt` and `posts/*.md` (drafts too).

- Agency goes to people: "usás la herramienta", not "la IA te ayuda".
- Tool verbs only: genera, produce, da un resultado. Never piensa, entiende, sabe, decide, dice, responde, escribe, se acuerda, aprende, ayuda, "alucina".
- No pronouns or names for it (ella, él, "Claude te dice"). Name the product or say "la herramienta de IA". Do not address it ("le pedís", "le explicás").
- No human roles or biological metaphors: agente, asistente, copiloto, tutor, cocreador, chatbot, alucinación.
- No effort or emotion ("le cuesta", "hay que convencerla").
- "IA" stays as the audience's word for the category. First mention: "herramientas de inteligencia artificial (IA)". Prefer "instrucciones" to "prompt" in new copy (not enforced).
- Enforced for the common phrasings by `node scripts/check-visual.mjs --only sin-personificar` (`scripts/visual/checks-voz.mjs`, part of `just check`; the sentences it must and must not flag are in `scripts/visual/corpus-voz.mjs`). Effort, emotion and biological metaphors beyond the listed verbs, and the first-mention and "prompt" preferences, are reviewed by eye. A new slip found in review goes into the corpus first. Spec: `voz-y-metaforas`, requirement "La IA es una herramienta, no una persona".


<!-- BEGIN BEADS CODEX SETUP: generated by bd setup codex -->
## Beads Issue Tracker

Use Beads (`bd`) for durable task tracking in repositories that include it. Use the `beads` skill at `.agents/skills/beads/SKILL.md` (project install) or `~/.agents/skills/beads/SKILL.md` (global install) for Beads workflow guidance, then use the `bd` CLI for issue operations.

### Quick Reference

```bash
bd ready                # Find available work
bd show <id>            # View issue details
bd update <id> --claim  # Claim work
bd close <id>           # Complete work
bd prime                # Refresh Beads context
```

### Rules

- Use `bd` for all task tracking; do not create markdown TODO lists.
- Run `bd prime` when Beads context is missing or stale. Codex 0.129.0+ can load Beads context automatically through native hooks; use `/hooks` to inspect or toggle them.
- Keep persistent project memory in Beads via `bd remember`; do not create ad hoc memory files.

**Architecture in one line:** issues live in a local Dolt DB; sync uses `refs/dolt/data` on your git remote; `.beads/issues.jsonl` is a passive export. See https://github.com/gastownhall/beads/blob/main/docs/core-concepts/sync-concepts.md for details and anti-patterns.
<!-- END BEADS CODEX SETUP -->
<!-- DDL:START -->
## dulce-de-leche (ddl v0.15.1)

Orchestrator for the charly-vibes tool ecosystem. Run `ddl init` to
install and configure all tools. Run `ddl status` for a health overview.

Commands:
- init     Bootstrap the toolset
- install  Install a single tool
- status   Show health overview
- doctor   Run diagnostics
- version  Show versions
- upgrade  Update tools
- migrate  Migrate configs
- scope    Show active .ddl/

## Beads storage semantics

- The live bd database is per-machine — it is never committed.
- `.beads/issues.jsonl` is the committed export, an output of `bd export`.
- Git is the sync mechanism: commit and pull/push the export like any
  tracked file. There is no dolt remote and no `bd dolt push`/`bd dolt pull`.

## Session-close protocol (every harness, every session)

A work session is NOT complete when the edits are done — it is complete
when the tracker and git reflect it. Close out with this ritual:

1. File issues for remaining work: `bd create <title>` (bd owns issue
   lifecycle; do not leave follow-ups in chat or TODO comments).
2. Run the quality gates: `just ci` (tests/linters/build; red -> green
   before you commit).
3. Close finished work with evidence: `bd close <id> -r "<what shipped,
   how verified>"`.
4. Export the tracker (git is the sync mechanism; the global gitignore
   excludes `.beads/`, hence the forced add):
   `bd export -o .beads/issues.jsonl && git add -f .beads/issues.jsonl && git commit`
5. `git pull --rebase` then `git push`. Work is NOT complete until the
   push succeeds; never say "ready to push when you are" — push.
6. `wai close` so the next session can resume cleanly.

## bd

- Tracker storage: the live bd database is per-machine and never committed; `.beads/issues.jsonl` is the committed export — commit and pull/push it like any tracked file; never merge stores by hand.
- Session close exports the tracker:
  `bd export -o .beads/issues.jsonl && git add -f .beads/issues.jsonl && git commit`

## Guides

Read a guide when its trigger applies:

- Read when writing or validating behavioral scenarios and change bindings. — .ddl/agents/ah.md
- Read before any tracker work: creating, updating, or exporting issues. — .ddl/agents/bd.md
- Read before claiming a task is done or skipping verification. — .ddl/agents/dont.md

<!-- DDL:END -->
