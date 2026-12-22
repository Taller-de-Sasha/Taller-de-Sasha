# Taller de Sasha — comandos de desarrollo

set positional-arguments

# Vale necesita el diccionario hunspell es_ES (es_ES.aff + es_ES.dic)
export DICPATH := env_var_or_default("DICPATH", env_var("HOME") + "/.local/share/hunspell")

port := "8765"
fuzz_port := "8766"

default:
    @just --list

# Genera el blog (posts/*.md → blog/<slug>/index.html)
blog:
    node scripts/build-blog.mjs

# Crea un borrador: just new <slug> (slug en kebab-case; la fecha es hoy)
new slug:
    #!/usr/bin/env bash
    set -euo pipefail
    slug="$1"
    file="posts/${slug}.md"
    node --input-type=module -e 'import { slugError } from "./scripts/blog/post.mjs"; const e = slugError(process.argv[1]); if (e) { console.error("Error: " + e); process.exit(1); }' "$slug"
    [ ! -e "$file" ] || { echo "Error: ya existe ${file}" >&2; exit 1; }
    title=$(printf '%s\n' "$slug" | tr '-' ' ' | awk '{$1=toupper(substr($1,1,1)) substr($1,2); print}')
    printf '%s\n' "---" "title: ${title}" "date: $(date +%Y-%m-%d)" "description: " "draft: true" "---" "" > "$file"
    echo "Creado: $file (borrador; just serve → http://localhost:{{port}}/blog/${slug}/)"

# Sirve el sitio en http://localhost:{{port}}, con los borradores de posts/ (marcados en el índice)
serve:
    node scripts/build-blog.mjs --drafts
    @echo "→ http://localhost:{{port}}/index.html"
    python3 -m http.server {{port}}

# Escenarios de identidad visual (todos, o: just check hero,correo)
check only="":
    node scripts/check-visual.mjs {{ if only == "" { "" } else { "--only " + only } }}

# Genera flyer/flyer.png (1080×1350) desde flyer/flyer.svg con Chrome
# (CHROME=/ruta/a/chrome, o el de ~/.cache/ms-playwright)
flyer:
    #!/usr/bin/env bash
    set -euo pipefail
    chrome="${CHROME:-}"
    if [ -z "$chrome" ]; then
        shopt -s nullglob
        candidates=("$HOME"/.cache/ms-playwright/chromium-*/chrome-linux64/chrome)
        [ "${#candidates[@]}" -eq 0 ] || chrome="$(printf '%s\n' "${candidates[@]}" | sort -V | tail -1)"
    fi
    [ -n "$chrome" ] || { echo "Error: no encuentro Chrome; definí CHROME=/ruta/a/chrome" >&2; exit 1; }
    "$chrome" --headless --no-sandbox --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
        --window-size=1080,1350 --virtual-time-budget=3000 \
        --screenshot="$PWD/flyer/flyer.png" "file://$PWD/flyer/flyer.svg"

# Falla si los precios, fechas y mails del flyer y de los mensajes dejan de coincidir con index.html
flyer-check:
    #!/usr/bin/env bash
    set -euo pipefail
    status=0
    for archivo in index.html flyer/flyer.svg flyer/mensaje-whatsapp.txt; do
        # sin la línea <desc> del SVG: repite los valores y taparía una deriva del texto visible
        texto="$(grep -v '<desc' "$archivo")"
        # shellcheck disable=SC2016  # los $ son literales: se buscan precios
        for valor in '$200.000' '$150.000' '$500.000' '6 de enero' '11 de enero' '13 de enero' 'taller@saxa.xyz' 'taller.saxa.xyz'; do
            grep -qF -- "$valor" <<<"$texto" || { echo "Error: falta '$valor' en $archivo" >&2; status=1; }
        done
    done
    # LinkedIn no lleva precios: solo fechas y link
    for valor in '6 de enero' '11 de enero' 'taller.saxa.xyz'; do
        grep -qF -- "$valor" flyer/mensaje-linkedin.txt || { echo "Error: falta '$valor' en flyer/mensaje-linkedin.txt" >&2; status=1; }
    done
    exit "$status"

# Corrector de tipeo (typos), de prosa en español (vale, con diccionario es_ES) y shellcheck
lint:
    typos
    vale posts README.md
    just shell

# shellcheck sobre los .sh, las recetas con shebang de este justfile y los run: de los workflows
# (necesita shellcheck, jq, just y actionlint; --staged revisa el índice en vez del árbol de trabajo)
shell *args:
    scripts/check-shell.sh {{args}}

# Instala las dependencias de desarrollo (Hegel, Vitest, Bombadil) si faltan
deps:
    [ node_modules/.package-lock.json -nt package-lock.json ] || npm ci

# Propiedades del blog con Hegel (tests/*.test.ts)
props: deps
    npx --no-install vitest run

# Bombadil explora el sitio local (landing y blog) y chequea
# bombadil/specification.ts. Cada corrida arranca a 1024 o a 360 px; Bombadil
# además redimensiona la ventana en los cortes de las media queries.
# Necesita Chrome: CHROME=/ruta/a/chrome, o el de ~/.cache/ms-playwright.
# Uso: just fuzz [tiempo por corrida, ej. 30s]
fuzz time="15s": deps blog
    #!/usr/bin/env bash
    set -euo pipefail
    chrome="${CHROME:-}"
    if [ -z "$chrome" ]; then
        shopt -s nullglob
        candidates=("$HOME"/.cache/ms-playwright/chromium-*/chrome-linux64/chrome)
        [ "${#candidates[@]}" -eq 0 ] || chrome="$(printf '%s\n' "${candidates[@]}" | sort -V | tail -1)"
    fi
    [ -n "$chrome" ] || { echo "Error: no encuentro Chrome; definí CHROME=/ruta/a/chrome" >&2; exit 1; }
    export CHROME="$chrome"
    out="$(mktemp -d)"
    port="{{fuzz_port}}"
    if (exec 3<>"/dev/tcp/127.0.0.1/${port}") 2>/dev/null; then
        echo "Error: el puerto ${port} está ocupado; liberalo (fuzz_port en el justfile)" >&2
        exit 1
    fi
    python3 -m http.server "$port" >/dev/null 2>&1 &
    server=$!
    trap 'kill "$server" 2>/dev/null || true' EXIT
    ready=0
    for _ in $(seq 25); do
        kill -0 "$server" 2>/dev/null || break
        if curl -sf -o /dev/null "http://localhost:${port}/"; then ready=1; break; fi
        sleep 0.2
    done
    [ "$ready" = 1 ] || { echo "Error: el servidor local no arrancó en el puerto ${port}" >&2; exit 1; }
    for width in 1024 360; do
        for path in / /blog/; do
            echo "→ ${path} a ${width}px"
            npx --no-install bombadil browser test --headless --width "$width" --height 800 \
                --time-limit "$1" --exit-on-violation \
                --output-path "${out}/${width}${path//\//_}.trace" \
                "http://localhost:${port}${path}" bombadil/specification.ts
        done
    done
    echo "Sin violaciones. Trazas en ${out}"

# Contratos de los specs
ah:
    ah check --run-tests --changes identidad-visual-taller

# Todo lo que corre en CI local
ci: blog check props shell ah flyer-check
