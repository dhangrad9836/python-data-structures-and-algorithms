/**
 * Structural validation for every module. Run with: bun run validate
 * Exits non-zero on any error so a broken module can never ship.
 */
import { MODULES, START, PROJECTS } from "../content/index.js";

const errors = [];
const warnings = [];

const BLOCKS = new Set(["p", "h", "ul", "ol", "note", "table", "code", "quote"]);

function check(cond, where, msg) {
  if (!cond) errors.push(`${where}: ${msg}`);
}

function checkText(label, value, where, minWords = 1) {
  check(typeof value === "string" && value.trim().length > 0, where, `${label} is empty`);
  if (typeof value === "string") {
    const words = value.trim().split(/\s+/).length;
    if (words < minWords) warnings.push(`${where}: ${label} has only ${words} words`);
  }
}

function checkCode(label, src, where) {
  check(typeof src === "string" && src.trim().length > 20, where, `${label} is missing or too short`);
  if (typeof src !== "string") return;
  if (/\n\s*\.\.\.\s*\n/.test(src)) errors.push(`${where}: ${label} contains a "..." placeholder`);
  if (/\bTODO\b|\bYOUR CODE HERE\b/.test(src) && !/starter/.test(label)) {
    warnings.push(`${where}: ${label} contains TODO/YOUR CODE HERE`);
  }
  if (!/def |class /.test(src)) warnings.push(`${where}: ${label} defines no function or class`);
}

function checkBody(body, where) {
  check(Array.isArray(body), where, "body must be an array");
  if (!Array.isArray(body)) return;
  check(body.length >= 4, where, `body has only ${body.length} blocks`);
  for (const [i, b] of body.entries()) {
    const w = `${where} block[${i}]`;
    check(b && typeof b === "object", w, "block is not an object");
    if (!b || typeof b !== "object") continue;
    check(BLOCKS.has(b.t), w, `unknown block type "${b.t}"`);
    if (b.t === "table") {
      check(Array.isArray(b.head) && b.head.length > 0, w, "table needs head");
      check(Array.isArray(b.rows) && b.rows.length > 0, w, "table needs rows");
      if (Array.isArray(b.head) && Array.isArray(b.rows)) {
        b.rows.forEach((r, ri) => {
          if (!Array.isArray(r) || r.length !== b.head.length) {
            errors.push(`${w}: row ${ri} has ${r?.length} cells, expected ${b.head.length}`);
          }
        });
      }
    }
    if (b.t === "ul" || b.t === "ol") check(Array.isArray(b.items) && b.items.length > 0, w, "list needs items");
    if (b.t === "note") checkText("note text", b.text, w, 8);
    if (b.t === "p") checkText("paragraph", b.text, w, 8);
    if (b.t === "code") {
      checkText("code block source", b.code, w, 1);
      if (typeof b.code === "string" && !/def |class |print\(/.test(b.code)) {
        warnings.push(`${w}: code block looks unlike Python`);
      }
    }
  }
}

const seenModules = new Set();
const seenLessons = new Set();
let lessonCount = 0;
let codeCount = 0;
let quizCount = 0;
let wordCount = 0;

for (const m of MODULES) {
  const where = `module ${m?.id ?? "?"}`;
  check(m && typeof m === "object", where, "module is not an object");
  if (!m) continue;

  check(/^m\d{2}$/.test(m.id), where, "id must look like m01");
  check(!seenModules.has(m.id), where, "duplicate module id");
  seenModules.add(m.id);
  check(Number.isInteger(m.number) && m.number >= 1, where, "number must be an integer");
  checkText("title", m.title, where, 2);
  checkText("tagline", m.tagline, where, 6);
  check(typeof m.hours === "number" && m.hours > 0, where, "hours must be a positive number");
  check(Array.isArray(m.objectives) && m.objectives.length >= 3, where, "needs at least 3 objectives");
  check(Array.isArray(m.lessons) && m.lessons.length === 3, where, `expected 3 lessons, found ${m.lessons?.length}`);

  if (!Array.isArray(m.lessons)) continue;

  m.lessons.forEach((l, idx) => {
    const lw = `${m.id}/${l?.id ?? `lesson-${idx + 1}`}`;
    lessonCount++;
    check(l && typeof l === "object", lw, "lesson is not an object");
    if (!l) return;

    check(l.id?.startsWith(`${m.id}-l`), lw, `lesson id must start with ${m.id}-l`);
    check(!seenLessons.has(l.id), lw, "duplicate lesson id");
    seenLessons.add(l.id);
    checkText("title", l.title, lw, 2);
    checkText("summary", l.summary, lw, 6);
    check(typeof l.minutes === "number" && l.minutes >= 10, lw, "minutes must be >= 10");

    checkBody(l.body, lw);
    const words = JSON.stringify(l.body || [])
      .replace(/[{}\[\]":,]/g, " ")
      .split(/\s+/)
      .filter(Boolean).length;
    wordCount += words;
    if (words < 380) warnings.push(`${lw}: body is thin (~${words} tokens)`);

    if (l.code) {
      codeCount++;
      checkCode("lesson code", l.code.source, lw);
      checkText("code filename", l.code.filename, lw, 1);
    } else {
      warnings.push(`${lw}: no reference program`);
    }

    check(Array.isArray(l.quiz) && l.quiz.length >= 2, lw, "needs at least 2 quiz questions");
    for (const [qi, q] of (l.quiz || []).entries()) {
      const qw = `${lw} quiz[${qi}]`;
      quizCount++;
      checkText("question", q.q, qw, 4);
      check(Array.isArray(q.options) && q.options.length === 4, qw, "needs exactly 4 options");
      check(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < (q.options?.length || 0), qw, "answer index out of range");
      checkText("explanation", q.why, qw, 10);
      if (q.options && new Set(q.options).size !== q.options.length) errors.push(`${qw}: duplicate options`);
    }

    const ex = l.exercise;
    check(!!ex, lw, "missing exercise");
    if (ex) {
      checkText("exercise title", ex.title, `${lw} exercise`, 2);
      checkText("exercise prompt", ex.prompt, `${lw} exercise`, 10);
      check(Array.isArray(ex.tasks) && ex.tasks.length >= 2, `${lw} exercise`, "needs at least 2 tasks");
      checkCode("starter", ex.starter, `${lw} exercise`);
      checkCode("solution", ex.solution, `${lw} exercise`);
      checkText("expected output", ex.expected, `${lw} exercise`, 1);
      if (/Show solution|TODO:/.test(ex.starter || "")) warnings.push(`${lw}: starter may leak the answer`);
    }

    check(Array.isArray(l.takeaways) && l.takeaways.length >= 3, lw, "needs at least 3 takeaways");
  });

  if (m.lab) {
    checkText("lab title", m.lab.title, `${m.id} lab`, 2);
    check(Array.isArray(m.lab.steps) && m.lab.steps.length >= 2, `${m.id} lab`, "needs at least 2 steps");
    if (m.lab.code) checkCode("lab code", m.lab.code.source, `${m.id} lab`);
  }
}

/* ---- projects ---- */

const seenProjects = new Set();
let projectFiles = 0;
for (const p of PROJECTS) {
  const pw = `project ${p?.id ?? "?"}`;
  check(p && typeof p === "object", pw, "project is not an object");
  if (!p) continue;
  check(!seenProjects.has(p.id), pw, "duplicate project id");
  seenProjects.add(p.id);
  checkText("title", p.title, pw, 2);
  checkText("tagline", p.tagline, pw, 6);
  check(Array.isArray(p.practicing) && p.practicing.length >= 4, pw, "needs at least 4 practised skills");
  check(Array.isArray(p.milestones) && p.milestones.length >= 4, pw, "needs at least 4 milestones");
  check(Array.isArray(p.files) && p.files.length >= 3, pw, "needs at least 3 files");
  checkBody(p.brief, `${pw} brief`);

  for (const f of p.files || []) {
    projectFiles++;
    checkText("file name", f.name, `${pw} ${f.name}`, 1);
    checkCode(`file ${f.name}`, f.code, pw);
    check(!/[\\/]/.test(f.name), pw, `file name "${f.name}" must be flat (no path separators)`);
  }
}

/* ---- start page ---- */

check(Array.isArray(START.blocks) && START.blocks.length >= 5, "start", "needs at least 5 blocks");
check(Array.isArray(START.plan) && START.plan.length >= 8, "start", "plan needs at least 8 weeks");
check(Array.isArray(START.faq) && START.faq.length >= 4, "start", "needs at least 4 FAQ entries");
checkBody(START.blocks, "start");

/* ---- report ---- */

console.log(`\nCS 214 content check`);
console.log(`  modules        ${MODULES.length}`);
console.log(`  lessons        ${lessonCount}`);
console.log(`  programs       ${codeCount}`);
console.log(`  quiz questions ${quizCount}`);
console.log(`  project files  ${projectFiles}`);
console.log(`  ~body tokens   ${wordCount.toLocaleString()}`);

if (warnings.length) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const w of warnings.slice(0, 40)) console.log(`  ! ${w}`);
  if (warnings.length > 40) console.log(`  … ${warnings.length - 40} more`);
}

if (errors.length) {
  console.error(`\nErrors (${errors.length}):`);
  for (const e of errors) console.error(`  x ${e}`);
  process.exit(1);
}

console.log("\nAll modules valid.\n");
