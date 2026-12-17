# Taller de Sasha — comandos de desarrollo

set positional-arguments

# Vale necesita el diccionario hunspell es_ES (es_ES.aff + es_ES.dic)
export DICPATH := env_var_or_default("DICPATH", env_var("HOME") + "/.local/share/hunspell")

port := "8765"

default:
    @just --list

# Genera el blog (posts/*.md → blog/<slug>/index.html)
blog:
    node scripts/build-blog.mjs

# Crea un post: just new <slug> (slug en kebab-case; la fecha es hoy)
new slug:
    #!/usr/bin/env bash
    set -euo pipefail
    slug="$1"
    file="posts/${slug}.md"
    [[ "$slug" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]] || { echo "Error: slug inválido '${slug}' (minúsculas, dígitos y guiones)" >&2; exit 1; }
    [ ! -e "$file" ] || { echo "Error: ya existe ${file}" >&2; exit 1; }
    title=$(printf '%s\n' "$slug" | tr '-' ' ' | awk '{$1=toupper(substr($1,1,1)) substr($1,2); print}')
    printf '%s\n' "---" "title: ${title}" "date: $(date +%Y-%m-%d)" "description: " "---" "" > "$file"
    echo "Creado: $file"

# Sirve el sitio en http://localhost:{{port}}
serve: blog
    @echo "→ http://localhost:{{port}}/index.html"
    python3 -m http.server {{port}}

# Escenarios de identidad visual (todos, o: just check hero,correo)
check only="":
    node scripts/check-visual.mjs {{ if only == "" { "" } else { "--only " + only } }}

# Corrector de tipeo (typos) y de prosa en español (vale, con diccionario es_ES)
lint:
    typos
    vale posts README.md

# Contratos de los specs
ah:
    ah check --run-tests --changes identidad-visual-taller

# Todo lo que corre en CI local
ci: blog check ah
