# Taller de Sasha — comandos de desarrollo

port := "8765"

default:
    @just --list

# Instala dependencias (solo la primera vez)
setup:
    npm install

# Genera dist/main.js (el widget)
build:
    npm run build

# Compila y sirve el sitio en http://localhost:{{port}}
serve: build
    @echo "→ http://localhost:{{port}}/index.html"
    python3 -m http.server {{port}}

# Escenarios de identidad visual (todos, o: just check hero,cita)
check only="":
    node scripts/check-visual.mjs {{ if only == "" { "" } else { "--only " + only } }}

# Lógica del widget (teclado)
test-widget:
    node scripts/test-widget.mjs

# Contratos de los specs
ah:
    ah check --run-tests --changes identidad-visual-taller

# Todo lo que corre en CI local
ci: build check test-widget ah
