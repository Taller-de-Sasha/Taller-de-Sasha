/**
 * Purpose: acceptance checks for the shellcheck gate (scripts/check-shell.sh).
 * Responsibilities: scenarios shell-fuentes (what is and is not checked),
 *   shell-staged (index vs working tree) and shell-herramientas (a broken or
 *   missing tool fails loudly). Each one builds a throwaway git repo, runs
 *   the real script in it and returns a list of errors.
 * Rationale: the gate once passed vacuously when its own extraction failed,
 *   and a comment starting with "shellcheck" was parsed as a directive; only
 *   a committed check keeps those from coming back. Needs git, shellcheck,
 *   just, jq and actionlint, the same tools as the gate.
 */

import { spawnSync } from "node:child_process";
import { copyFileSync, chmodSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { need } from "./util.mjs";

const SCRIPT = "scripts/check-shell.sh";
const BAD_SH = "#!/usr/bin/env bash\necho $1\n";
const GOOD_SH = '#!/usr/bin/env bash\necho "$1"\n';
const RECIPE = (line) => `x := "a b"\n\nr:\n    #!/usr/bin/env bash\n    ${line}\n`;
const WORKFLOW = (run) => `name: t\non: push\njobs:\n  j:\n    runs-on: ubuntu-latest\n    steps:\n      - run: ${run}\n`;

const cleanEnv = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")));
const where = (tool) => spawnSync("sh", ["-c", `command -v ${tool}`], { encoding: "utf8" }).stdout.trim();
const run = (cmd, args, cwd, env = cleanEnv()) => spawnSync(cmd, args, { cwd, env, encoding: "utf8" });

const write = (dir, files) =>
  Object.entries(files).forEach(([name, text]) => {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), text);
  });

// A throwaway repo holding the real script and `files`, all staged (forced: a
// global gitignore may hide .beads/); removed after `fn(dir)`.
const withRepo = (files, fn) => {
  const dir = mkdtempSync(join(tmpdir(), "shell-gate-"));
  try {
    run("git", ["init", "-q", "."], dir);
    mkdirSync(join(dir, "scripts"));
    copyFileSync(SCRIPT, join(dir, SCRIPT));
    write(dir, files);
    run("git", ["add", "-A", "-f"], dir);
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

const gate = (dir, args = [], env = cleanEnv()) => run(where("bash"), [SCRIPT, ...args], dir, env);
const verdict = (files, args = []) => withRepo(files, (dir) => gate(dir, args));
const out = (r) => r.stdout + r.stderr;

const fileErrors = () => {
  const sh = verdict({ "a.sh": BAD_SH });
  const hook = verdict({ ".beads/hooks/gen.sh": BAD_SH });
  return [
    ...need(sh.status === 1 && /SC2086/.test(out(sh)), "un .sh con defecto no falla"),
    ...need(hook.status === 0, "los hooks generados de .beads/ se revisan"),
  ];
};

const embeddedErrors = () => {
  const recipe = verdict({ justfile: RECIPE("echo $1") });
  const wf = verdict({ ".github/workflows/t.yml": WORKFLOW("echo $FOO") });
  return [
    ...need(recipe.status === 1 && /recipe 'r'/.test(out(recipe)), "una receta con shebang y defecto no falla"),
    ...need(wf.status === 1 && /SC2086/.test(out(wf)), "un run: de workflow con defecto no falla"),
  ];
};

const interpolationErrors = () => {
  const bare = verdict({ justfile: RECIPE("printf '%s\\n' {{x}}") });
  const quoted = verdict({ justfile: RECIPE("printf '%s\\n' \"{{x}}\"") });
  return [
    ...need(bare.status === 1, "un {{x}} sin comillas en una receta no se marca"),
    ...need(quoted.status === 0, "un \"{{x}}\" entre comillas se marca sin motivo"),
  ];
};

const stagedErrors = () =>
  withRepo({ "a.sh": BAD_SH }, (dir) => {
    write(dir, { "a.sh": GOOD_SH });
    const tree = gate(dir);
    const staged = gate(dir, ["--staged"]);
    return [
      ...need(tree.status === 0, "sin --staged revisa el índice en vez del árbol de trabajo"),
      ...need(staged.status === 1, "--staged no ve el contenido malo del índice"),
    ];
  });

// A directory holding only symlinks to `tools`, so PATH can lack the rest.
const toolDir = (dir, tools) => {
  const bin = join(dir, "bin");
  mkdirSync(bin);
  tools.forEach((t) => symlinkSync(where(t), join(bin, t)));
  return bin;
};
const TOOLS = ["git", "shellcheck", "just", "jq", "mktemp", "rm"];

const missingToolErrors = () =>
  withRepo({ ".github/workflows/t.yml": WORKFLOW("echo hi") }, (dir) => {
    const r = gate(dir, [], { ...cleanEnv(), PATH: toolDir(dir, TOOLS) });
    return need(r.status === 2 && /actionlint/.test(out(r)), "sin actionlint debía salir 2 y nombrarlo");
  });

const brokenJqErrors = () =>
  withRepo({ justfile: RECIPE("echo $1") }, (dir) => {
    const shim = join(dir, "shim");
    mkdirSync(shim);
    writeFileSync(join(shim, "jq"), `#!/bin/sh\ncase "$*" in *to_entries*) exit 5;; esac\nexec ${where("jq")} "$@"\n`);
    chmodSync(join(shim, "jq"), 0o755);
    const r = gate(dir, [], { ...cleanEnv(), PATH: `${shim}:${process.env.PATH}` });
    return need(r.status !== 0, "un jq roto dejó pasar la puerta sin revisar nada");
  });

const usageErrors = () => need(verdict({}, ["--otro"]).status === 2, "un argumento desconocido debía salir 2");

export const shellChecks = {
  "shell-fuentes": () => [...fileErrors(), ...embeddedErrors(), ...interpolationErrors()],
  "shell-staged": stagedErrors,
  "shell-herramientas": () => [...missingToolErrors(), ...brokenJqErrors(), ...usageErrors()],
};
