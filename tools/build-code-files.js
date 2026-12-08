/**
 * Generates real .py files from the course content so the repository is a
 * usable VS Code workspace: code/<module>/<lesson>_<name>.py plus projects/.
 *
 *   bun run code
 *
 * Then byte-compiles everything to prove each program is at least syntactically
 * valid Python. Run from the repository root.
 */
import { mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MODULES, PROJECTS } from "../content/index.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const base = (name) => String(name || "program.py").replace(/\.py$/i, "").replace(/[^\w.-]+/g, "_");

const written = [];

async function put(path, text) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, text.endsWith("\n") ? text : `${text}\n`, "utf8");
  written.push(path);
}

const index = [];

for (const m of MODULES) {
  const rows = [];
  const dir = join(root, "code", m.id);

  for (const l of m.lessons) {
    if (l.code?.source) {
      const name = `${l.id}_${base(l.code.filename)}.py`;
      await put(join(dir, name), l.code.source);
      rows.push([l.title, `code/${m.id}/${name}`, "lesson program"]);
    }
    if (l.exercise?.starter) {
      const name = `${l.id}_exercise_starter.py`;
      await put(join(dir, name), l.exercise.starter);
      rows.push([`${l.title} — starter`, `code/${m.id}/${name}`, "exercise"]);
    }
    if (l.exercise?.solution) {
      const name = `${l.id}_exercise_solution.py`;
      await put(join(dir, name), l.exercise.solution);
      rows.push([`${l.title} — solution`, `code/${m.id}/${name}`, "solution"]);
    }
  }

  if (m.lab?.code?.source) {
    const name = `${m.id}_lab_${base(m.lab.code.filename)}.py`;
    await put(join(dir, name), m.lab.code.source);
    rows.push([`${m.title} — lab`, `code/${m.id}/${name}`, "lab"]);
  }

  index.push({ m, rows });
}

for (const p of PROJECTS) {
  for (const f of p.files || []) {
    await put(join(root, "projects", p.id, f.name), f.code);
  }
}

/* code/README.md — a flat index of every file */
const lines = [
  "# Code index",
  "",
  "Every program from the course, generated from `content/`. Type from a blank file;",
  "run these to compare. Run from the repository root:",
  "",
  "```bash",
  "python code/m01/m01-l1_growth_lab.py",
  "python projects/01_study_workflow/main.py",
  "```",
  "",
];
for (const { m, rows } of index) {
  lines.push(`## Module ${String(m.number).padStart(2, "0")} — ${m.title}`, "");
  for (const [title, path] of rows) lines.push(`- **${title}** — \`${path}\``);
  lines.push("");
}
await put(join(root, "code", "README.md"), lines.join("\n"));

/* syntax check */
const python = await (async () => {
  for (const candidate of ["python", "python3"]) {
    try {
      const probe = Bun.spawnSync({ cmd: [candidate, "--version"], stdout: "pipe", stderr: "pipe" });
      if (probe.exitCode === 0) return candidate;
    } catch {
      /* try next */
    }
  }
  return null;
})();

let failures = 0;
if (python) {
  const py = written.filter((p) => p.endsWith(".py"));
  for (const file of py) {
    const r = Bun.spawnSync({ cmd: [python, "-m", "py_compile", file], stdout: "pipe", stderr: "pipe" });
    if (r.exitCode !== 0) {
      failures++;
      console.error(`syntax error: ${file}`);
      console.error(new TextDecoder().decode(r.stderr).trim());
    }
  }
  // remove __pycache__ dirs created by py_compile
  for (const dir of [join(root, "code"), join(root, "projects")]) {
    try {
      const found = [...new Bun.Glob("**/__pycache__").scanSync({ cwd: dir, onlyFiles: false })];
      for (const f of found) await rm(join(dir, f), { recursive: true, force: true });
    } catch {
      /* nothing to clean */
    }
  }
} else {
  console.warn("python not found on PATH — wrote files without a syntax check");
}

console.log(`Wrote ${written.length} files (${written.filter((p) => p.endsWith(".py")).length} Python).`);
if (python) console.log(`Byte-compiled with ${python}: ${failures ? `${failures} failure(s)` : "all good"}.`);
process.exit(failures ? 1 : 0);
