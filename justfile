# Taller de Sasha — comandos de desarrollo

port := "8765"

default:
    @just --list

# Sirve el sitio en http://localhost:{{port}}
serve:
    @echo "→ http://localhost:{{port}}/index.html"
    python3 -m http.server {{port}}

# Escenarios de identidad visual (todos, o: just check hero,correo)
check only="":
    node scripts/check-visual.mjs {{ if only == "" { "" } else { "--only " + only } }}

# Contratos de los specs
ah:
    ah check --run-tests --changes identidad-visual-taller

# Todo lo que corre en CI local
ci: check ah
