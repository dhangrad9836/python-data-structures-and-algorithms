import { MODULES, START, PROJECTS } from "./content/index.js";

/* ==========================================================================
   CS 214 — static course app
   No build step, no dependencies, hash routing so GitHub Pages never 404s.
   ========================================================================== */

const $ = (sel, root = document) => root.querySelector(sel);

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* Inline markdown: `code`, **bold**, *italic*, [label](url). Code spans are
   protected first so their contents are never re-parsed. */
function md(text) {
  if (text == null) return "";
  const codes = [];
  let s = esc(text).replace(/`([^`]+)`/g, (_m, c) => {
    codes.push(c);
    return `\u0000${codes.length - 1}\u0000`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[\s(])\*([^*\n]+)\*(?=$|[\s).,;:!?])/g, "$1<em>$2</em>");
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  s = s.replace(/\u0000(\d+)\u0000/g, (_m, i) => `<code>${codes[Number(i)]}</code>`);
  return s;
}

const ALL = [];
MODULES.forEach((m) => m.lessons.forEach((l) => ALL.push({ m, l })));

const findModule = (id) => MODULES.find((m) => m.id === id);
const findLesson = (mid, lid) => {
  const m = findModule(mid);
  if (!m) return null;
  const l = m.lessons.find((x) => x.id === lid);
  return l ? { m, l } : null;
};
const totalHours = MODULES.reduce((sum, m) => sum + (m.hours || 0), 0);

/* ---------- progress ---------- */

const STORE_KEY = "cs214.progress.v1";
let progress = new Set();

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) progress = new Set(JSON.parse(raw).filter((x) => typeof x === "string"));
  } catch {
    progress = new Set();
  }
}
function saveProgress() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify([...progress]));
  } catch {
    /* private mode: progress stays in memory */
  }
}
const isDone = (id) => progress.has(id);

/* ---------- state ---------- */

let codeSeq = 0;
let searchQuery = "";
let current = { mid: null, lid: null };
let mobileNavOpen = false;

/* ---------- rendering primitives ---------- */

function codeBlock(code, filename = "python", caption = "") {
  const id = `cb-${codeSeq++}`;
  return `<figure class="codeblock" id="${id}">
    <figcaption><span class="fname">${esc(filename)}</span>
      <button type="button" class="copy-btn" data-copy="${id}">Copy</button></figcaption>
    <pre><code>${esc(code)}</code></pre>
    ${caption ? `<p class="code-caption">${md(caption)}</p>` : ""}
  </figure>`;
}

const NOTE_LABELS = {
  tip: "Tip",
  warn: "Watch out",
  info: "Note",
  mri: "In the scanner",
};

function blocks(list) {
  if (!Array.isArray(list)) return "";
  return list
    .map((b) => {
      if (!b || typeof b !== "object") return "";
      switch (b.t) {
        case "p":
          return `<p>${md(b.text)}</p>`;
        case "h":
          return `<h3>${md(b.text)}</h3>`;
        case "ul":
          return `<ul>${(b.items || []).map((i) => `<li>${md(i)}</li>`).join("")}</ul>`;
        case "ol":
          return `<ol>${(b.items || []).map((i) => `<li>${md(i)}</li>`).join("")}</ol>`;
        case "note":
          return `<div class="note note-${esc(b.kind || "info")}">
            <span class="note-label">${esc(b.title || NOTE_LABELS[b.kind] || "Note")}</span>
            <p>${md(b.text)}</p></div>`;
        case "table":
          return `<div class="table-wrap"><table>
            <thead><tr>${(b.head || []).map((h) => `<th>${md(h)}</th>`).join("")}</tr></thead>
            <tbody>${(b.rows || [])
              .map((r) => `<tr>${r.map((c) => `<td>${md(c)}</td>`).join("")}</tr>`)
              .join("")}</tbody></table></div>`;
        case "code":
          return codeBlock(b.code || "", b.filename || "python", b.caption || "");
        case "quote":
          return `<blockquote><p>${md(b.text)}</p>${b.by ? `<cite>${esc(b.by)}</cite>` : ""}</blockquote>`;
        default:
          return "";
      }
    })
    .join("");
}

function quizBlock(q, index) {
  return `<div class="quiz" data-quiz="${index}" data-answer="${Number(q.answer)}">
    <p class="q"><span class="pill pill-accent">Check ${index + 1}</span> ${md(q.q)}</p>
    ${(q.options || [])
      .map(
        (o, i) => `<button type="button" class="opt" data-i="${i}">
          <span class="mark">${String.fromCharCode(65 + i)}</span><span>${md(o)}</span></button>`
      )
      .join("")}
    <div class="why" hidden><b>Why:</b> ${md(q.why)}</div>
  </div>`;
}

/* ---------- chrome ---------- */

function doneCount() {
  return ALL.filter(({ l }) => isDone(l.id)).length;
}

function refreshChrome() {
  const done = doneCount();
  const pct = ALL.length ? Math.round((done / ALL.length) * 100) : 0;
  const ring = $("#ring");
  if (ring) ring.style.setProperty("--p", `${pct}%`);
  const pctEl = $("#ringPct");
  if (pctEl) pctEl.textContent = `${pct}%`;
  const titleEl = $("#progressTitle");
  if (titleEl) titleEl.textContent = `${done} of ${ALL.length} lessons`;
  buildNav();
}

function buildNav() {
  const nav = $("#nav");
  if (!nav) return;
  const q = searchQuery.trim().toLowerCase();
  let hits = 0;

  const html = MODULES.map((m) => {
    const lessons = m.lessons.filter((l) => {
      if (!q) return true;
      return `${m.title} ${l.title} ${l.summary || ""}`.toLowerCase().includes(q);
    });
    const moduleMatches = q && m.title.toLowerCase().includes(q);
    if (q && !lessons.length && !moduleMatches) return "";
    hits += lessons.length;
    const open = !q && (current.mid === m.id || (!current.mid && m.id === "m01"));
    const moduleDone = m.lessons.filter((l) => isDone(l.id)).length;
    return `<div class="nav-mod ${open ? "open" : ""} ${current.mid === m.id ? "active" : ""}">
      <a class="nav-mod-head" href="#/module/${m.id}">
        <span class="nav-num">${String(m.number).padStart(2, "0")}</span>
        <span class="nav-title">${esc(m.title)}</span>
        <span class="nav-count">${moduleDone}/${m.lessons.length}</span>
      </a>
      <div class="nav-lessons">
        ${lessons
          .map(
            (l, i) => `<a class="nav-lesson ${isDone(l.id) ? "done" : ""} ${
              current.lid === l.id ? "active" : ""
            }" href="#/lesson/${m.id}/${l.id}">
              <span class="dot"></span><span>${i + 1}. ${esc(l.title)}</span></a>`
          )
          .join("")}
      </div>
    </div>`;
  }).join("");

  nav.innerHTML = html || `<p class="nav-empty">No lesson matches “${esc(searchQuery)}”.</p>`;
  if (q && !hits) nav.innerHTML = `<p class="nav-empty">No lesson matches “${esc(searchQuery)}”.</p>`;
}

function closeNav() {
  mobileNavOpen = false;
  document.body.classList.remove("nav-open");
  const btn = $("#menuBtn");
  if (btn) btn.setAttribute("aria-expanded", "false");
}

/* ---------- pages ---------- */

function renderHome() {
  const modules = MODULES.map((m) => {
    const done = m.lessons.filter((l) => isDone(l.id)).length;
    return `<a class="card ${done === m.lessons.length ? "done" : ""}" href="#/module/${m.id}">
      <div class="card-top">
        <span class="card-num">MODULE ${String(m.number).padStart(2, "0")}</span>
        <span class="pill ${done === m.lessons.length ? "pill-green" : ""}">${done}/${m.lessons.length}</span>
      </div>
      <h3>${esc(m.title)}</h3>
      <p>${md(m.tagline)}</p>
      <div class="card-meta"><span>${m.lessons.length} lessons</span><span>${m.hours} h</span></div>
    </a>`;
  }).join("");

  const faq = (START.faq || [])
    .map(
      (f) => `<details class="faq"><summary>${md(f.q)}</summary><p>${md(f.a)}</p></details>`
    )
    .join("");

  return `<section class="hero">
    <div class="hero-grid">
      <div>
        <p class="eyebrow">CS 214 · Medical imaging track</p>
        <h1>Algorithms &amp; data structures,<br /><span class="accent">one MRI study at a time.</span></h1>
        <p class="lede">${md(START.tagline)}</p>
        <div class="btn-row">
          <a class="btn" href="#/lesson/m01/m01-l1">Start module 01 <span aria-hidden="true">→</span></a>
          <a class="btn btn-ghost" href="#/projects">See the capstones</a>
        </div>
      </div>
      <div class="scan-card" aria-hidden="true">
        <span class="scan-badge">MR · AX T2</span>
        <div class="scan-cross"><span></span><span></span></div>
        <div class="scan-tags">
          <span>TR <b>4000</b></span><span>TE <b>92</b></span><span><b>512²</b></span><span>3.0 mm</span>
        </div>
      </div>
    </div>
    <div class="stat-strip">
      <div class="stat"><b>${MODULES.length}</b><span>Modules</span></div>
      <div class="stat"><b>${ALL.length}</b><span>Lessons</span></div>
      <div class="stat"><b>${totalHours}</b><span>Study hours</span></div>
      <div class="stat"><b>${PROJECTS.length}</b><span>Capstones</span></div>
    </div>
  </section>

  <article class="prose">${blocks(START.blocks)}</article>

  <h2>The modules</h2>
  <div class="card-grid">${modules}</div>

  <h2>How the course is graded (by you)</h2>
  <div class="prose">${blocks(START.grading || [])}</div>

  <h2>Questions before you start</h2>
  ${faq}

  <div class="callout-line">
    <strong>Next step:</strong> open <a href="#/lesson/m01/m01-l1">Module 01 · Lesson 1</a>,
    open VS Code next to it, and type the program by hand. Mark the lesson complete when
    it runs and you can explain every line.
  </div>`;
}

function renderPlan() {
  const syllabus = `<div class="table-wrap"><table>
    <thead><tr><th>#</th><th>Module</th><th>What it covers</th><th>Hours</th></tr></thead>
    <tbody>${MODULES.map(
      (m) => `<tr>
        <td><code>${String(m.number).padStart(2, "0")}</code></td>
        <td><a href="#/module/${m.id}">${esc(m.title)}</a></td>
        <td>${md(m.tagline)}</td>
        <td>${m.hours}</td></tr>`
    ).join("")}</tbody></table></div>`;

  const planRows = (START.plan || [])
    .map(
      (p) => `<tr><td><strong>${esc(p.week)}</strong></td><td>${md(p.focus)}</td><td>${md(p.deliverable)}</td></tr>`
    )
    .join("");

  return `<p class="eyebrow">Course plan</p>
    <h1>The 14-week plan</h1>
    <p class="lede">Roughly ${totalHours} hours of lessons plus three capstones. At eight hours a
    week this fits a semester; at four hours a week it becomes a year, and that is fine.</p>
    <div class="prose">${blocks(START.planIntro || [])}</div>
    <h2>Syllabus</h2>
    ${syllabus}
    <h2>Week by week</h2>
    <div class="table-wrap"><table>
      <thead><tr><th>Week</th><th>Focus</th><th>Deliverable</th></tr></thead>
      <tbody>${planRows}</tbody>
    </table></div>
    <div class="callout-line"><strong>Rule of thumb:</strong> never move to the next module with a
    program you could not write from a blank file. Re-typing beats re-reading.</div>
    <div class="btn-row"><a class="btn" href="#/lesson/m01/m01-l1">Start now</a></div>`;
}

function renderModule(m) {
  const done = m.lessons.filter((l) => isDone(l.id)).length;
  const idx = MODULES.indexOf(m);

  const lessons = m.lessons
    .map(
      (l, i) => `<a class="lesson-row ${isDone(l.id) ? "done" : ""}" href="#/lesson/${m.id}/${l.id}">
        <span class="idx">${isDone(l.id) ? "✓" : i + 1}</span>
        <span><h3>${esc(l.title)}</h3><p>${md(l.summary || "")}</p></span>
        <span class="mins">${l.minutes || 30} min</span>
      </a>`
    )
    .join("");

  const lab = m.lab
    ? `<h2>Module lab</h2>
       <div class="prose"><p><strong>${md(m.lab.title)}</strong> ${md(m.lab.brief)}</p></div>
       ${m.lab.steps && m.lab.steps.length
         ? `<div class="milestones">${m.lab.steps
             .map(
               (s, i) => `<div class="milestone"><span class="n">${i + 1}</span>
                 <div><h4>${md(s.title)}</h4><p>${md(s.text)}</p></div></div>`
             )
             .join("")}</div>`
         : ""}
       ${m.lab.code ? codeBlock(m.lab.code.source, m.lab.code.filename, m.lab.code.caption || "") : ""}`
    : "";

  const next = MODULES[idx + 1];

  return `<nav class="crumbs"><a href="#/">CS 214</a><span class="sep">/</span><span>Module ${String(
    m.number
  ).padStart(2, "0")}</span></nav>

  <header class="mod-head">
    <p class="eyebrow">Module ${String(m.number).padStart(2, "0")} · ${m.hours} hours</p>
    <h1>${esc(m.title)}</h1>
    <p class="lede">${md(m.tagline)}</p>
    <div class="mod-meta">
      <span class="pill">${m.lessons.length} lessons</span>
      <span class="pill ${done === m.lessons.length ? "pill-green" : ""}">${done}/${m.lessons.length} complete</span>
      ${m.theme ? `<span class="pill pill-warm">MRI thread</span>` : ""}
    </div>
  </header>

  ${m.theme ? `<div class="note note-mri"><span class="note-label">The MRI thread</span><p>${md(m.theme)}</p></div>` : ""}

  <h2>What you will be able to do</h2>
  <ul class="objectives">${(m.objectives || []).map((o) => `<li>${md(o)}</li>`).join("")}</ul>

  ${m.prereqs ? `<div class="note"><span class="note-label">Prerequisites</span><p>${md(m.prereqs)}</p></div>` : ""}

  <h2>Lessons</h2>
  <div class="lesson-list">${lessons}</div>

  ${lab}

  <div class="done-row">
    <p>Work through the lessons in order. Type each program into VS Code before you run it.</p>
    <a class="btn" href="#/lesson/${m.id}/${m.lessons[0].id}">${done ? "Revisit lesson 1" : "Start lesson 1"} →</a>
  </div>

  ${next ? `<p class="muted">Next up: <a href="#/module/${next.id}">Module ${String(next.number).padStart(2, "0")} · ${esc(next.title)}</a></p>` : ""}`;
}

function renderLesson(m, l) {
  const pos = ALL.findIndex((x) => x.l.id === l.id);
  const prev = pos > 0 ? ALL[pos - 1] : null;
  const next = pos >= 0 && pos < ALL.length - 1 ? ALL[pos + 1] : null;
  const done = isDone(l.id);

  const quiz = (l.quiz || []).map(quizBlock).join("");
  const ex = l.exercise;

  const exercise = ex
    ? `<section class="exercise">
        <h3>Your turn: ${esc(ex.title || "practice")}</h3>
        <p>${md(ex.prompt || "")}</p>
        ${ex.tasks && ex.tasks.length ? `<ol class="tasks">${ex.tasks.map((t) => `<li>${md(t)}</li>`).join("")}</ol>` : ""}
        ${ex.expected ? `<p class="expected">Expected output\n${esc(ex.expected)}</p>` : ""}
        ${
          ex.hint
            ? `<details class="hint"><summary>Need a hint?</summary><p>${md(ex.hint)}</p></details>`
            : ""
        }
        <h4>Starter — type this first</h4>
        ${codeBlock(ex.starter || "", "exercise_starter.py")}
        <button type="button" class="btn btn-ghost" data-solution="sol-${codeSeq}" aria-expanded="false">Show solution</button>
        <div class="solution" id="sol-${codeSeq}" hidden>
          <h4>One working solution</h4>
          ${codeBlock(ex.solution || "", "exercise_solution.py")}
        </div>
      </section>`
    : "";

  return `<nav class="crumbs">
      <a href="#/">CS 214</a><span class="sep">/</span>
      <a href="#/module/${m.id}">Module ${String(m.number).padStart(2, "0")}</a><span class="sep">/</span>
      <span>Lesson ${m.lessons.indexOf(l) + 1}</span>
    </nav>

    <header class="lesson-head">
      <p class="eyebrow">Module ${String(m.number).padStart(2, "0")} · Lesson ${m.lessons.indexOf(l) + 1} · ${
        l.minutes || 30
      } min</p>
      <h1>${esc(l.title)}</h1>
      ${l.summary ? `<p class="lede">${md(l.summary)}</p>` : ""}
      ${done ? `<div class="mod-meta"><span class="pill pill-green">Completed</span></div>` : ""}
    </header>

    <article class="prose">${blocks(l.body)}</article>
    ${l.code ? codeBlock(l.code.source, l.code.filename, l.code.caption || "") : ""}

    ${quiz ? `<h2>Check yourself</h2>${quiz}` : ""}
    ${exercise}

    ${
      l.takeaways && l.takeaways.length
        ? `<section class="takeaways"><h3>Takeaways</h3><ul>${l.takeaways
            .map((t) => `<li>${md(t)}</li>`)
            .join("")}</ul></section>`
        : ""
    }

    <div class="done-row">
      <p>Only mark this complete once the program runs and you can explain each line.</p>
      <button type="button" class="btn" data-complete="${l.id}" aria-pressed="${done}">${
        done ? "Completed ✓" : "Mark lesson complete"
      }</button>
    </div>

    <nav class="pager" aria-label="Lesson navigation">
      ${
        prev
          ? `<a href="#/lesson/${prev.m.id}/${prev.l.id}"><span class="dir">← Previous</span><span class="t">${esc(
              prev.l.title
            )}</span></a>`
          : `<a href="#/module/${m.id}"><span class="dir">← Up</span><span class="t">Module overview</span></a>`
      }
      ${
        next
          ? `<a class="next" href="#/lesson/${next.m.id}/${next.l.id}"><span class="dir">Next →</span><span class="t">${esc(
              next.l.title
            )}</span></a>`
          : `<a class="next" href="#/projects"><span class="dir">Next →</span><span class="t">Capstone projects</span></a>`
      }
    </nav>`;
}

function renderProjects() {
  const cards = PROJECTS.map(
    (p) => `<a class="project-card" href="#/project/${p.id}">
      <div class="card-top">
        <span class="card-num">PROJECT ${String(p.number).padStart(2, "0")}</span>
        <span class="pill ${p.difficulty === "Stretch" ? "pill-warm" : "pill-accent"}">${esc(p.difficulty || "Core")}</span>
      </div>
      <h3>${esc(p.title)}</h3>
      <p>${md(p.tagline)}</p>
      <div class="tag-row">${(p.stack || []).map((s) => `<span class="pill">${esc(s)}</span>`).join("")}
        <span class="pill">${p.hours || 10} h</span></div>
    </a>`
  ).join("");

  return `<p class="eyebrow">Capstones</p>
    <h1>Three projects that look like work</h1>
    <p class="lede">Each capstone is a complete, multi-file Python program you build yourself,
    then put on GitHub. They combine every module, and each one is the kind of thing you can
    actually explain in a job interview.</p>
    ${cards}
    <div class="callout-line"><strong>How to use them:</strong> read the brief, build the
    milestones in order, and only open the reference code when you are stuck for more than
    twenty minutes. The repository for this course already contains the finished files, so
    you can diff your version against them.</div>`;
}

function renderProject(p) {
  const idx = PROJECTS.indexOf(p);
  const next = PROJECTS[idx + 1];
  const files = (p.files || [])
    .map(
      (f) => `<div class="file-block">
        <h3>${esc(f.name)}</h3>
        ${f.note ? `<p class="why">${md(f.note)}</p>` : ""}
        ${codeBlock(f.code, f.name)}
      </div>`
    )
    .join("");

  const milestones = (p.milestones || [])
    .map(
      (s, i) => `<div class="milestone"><span class="n">${i + 1}</span>
        <div><h4>${md(s.title)}</h4><p>${md(s.text)}</p></div></div>`
    )
    .join("");

  return `<nav class="crumbs"><a href="#/projects">Capstones</a><span class="sep">/</span><span>Project ${String(
    p.number
  ).padStart(2, "0")}</span></nav>
    <header class="mod-head">
      <p class="eyebrow">Capstone ${String(p.number).padStart(2, "0")} · ${p.hours || 10} hours</p>
      <h1>${esc(p.title)}</h1>
      <p class="lede">${md(p.tagline)}</p>
      <div class="mod-meta">${(p.stack || []).map((s) => `<span class="pill">${esc(s)}</span>`).join("")}
        <span class="pill ${p.difficulty === "Stretch" ? "pill-warm" : "pill-accent"}">${esc(p.difficulty || "Core")}</span></div>
    </header>

    <article class="prose">${blocks(p.brief)}</article>

    <h2>What you practise</h2>
    <ul class="objectives">${(p.practicing || []).map((x) => `<li>${md(x)}</li>`).join("")}</ul>

    <h2>Build it in this order</h2>
    <div class="milestones">${milestones}</div>

    <h2>The finished program</h2>
    <p class="muted">Type it, do not paste it. The files are also in the repository under
    <code>projects/</code>, so you can run them and compare.</p>
    ${files}

    ${
      p.stretch && p.stretch.length
        ? `<h2>Stretch goals</h2><div class="prose"><ul>${p.stretch
            .map((s) => `<li>${md(s)}</li>`)
            .join("")}</ul></div>`
        : ""
    }

    ${
      p.showcase && p.showcase.length
        ? `<section class="takeaways"><h3>Put it on your GitHub</h3><ul>${p.showcase
            .map((s) => `<li>${md(s)}</li>`)
            .join("")}</ul></section>`
        : ""
    }

    <nav class="pager">
      <a href="#/projects"><span class="dir">← All</span><span class="t">Capstones</span></a>
      ${
        next
          ? `<a class="next" href="#/project/${next.id}"><span class="dir">Next →</span><span class="t">${esc(
              next.title
            )}</span></a>`
          : `<a class="next" href="#/lesson/m11/m11-l1"><span class="dir">Next →</span><span class="t">Module 11: the job</span></a>`
      }
    </nav>`;
}

function renderNotFound() {
  return `<p class="eyebrow">404</p><h1>That page is not in the scanner.</h1>
    <p class="lede">The link points at a lesson that does not exist. Start from the syllabus.</p>
    <div class="btn-row"><a class="btn" href="#/">Back to the course</a></div>`;
}

/* ---------- router ---------- */

function parseHash() {
  return location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
}

function route() {
  const parts = parseHash();
  const view = $("#view");
  if (!view) return;

  codeSeq = 0;
  current = { mid: null, lid: null };
  let html;
  let title = "CS 214 · Algorithms & Data Structures for Medical Imaging";

  if (parts.length === 0) {
    html = renderHome();
  } else if (parts[0] === "module" && parts[1]) {
    const m = findModule(parts[1]);
    if (m) {
      current.mid = m.id;
      html = renderModule(m);
      title = `${m.title} · CS 214`;
    } else html = renderNotFound();
  } else if (parts[0] === "lesson" && parts[1] && parts[2]) {
    const hit = findLesson(parts[1], parts[2]);
    if (hit) {
      current = { mid: hit.m.id, lid: hit.l.id };
      html = renderLesson(hit.m, hit.l);
      title = `${hit.l.title} · CS 214`;
    } else html = renderNotFound();
  } else if (parts[0] === "projects") {
    html = renderProjects();
    title = "Capstone projects · CS 214";
  } else if (parts[0] === "project" && parts[1]) {
    const p = PROJECTS.find((x) => x.id === parts[1]);
    if (p) {
      html = renderProject(p);
      title = `${p.title} · CS 214`;
    } else html = renderNotFound();
  } else if (parts[0] === "plan") {
    html = renderPlan();
    title = "14-week plan · CS 214";
  } else {
    html = renderNotFound();
  }

  view.innerHTML = html;
  document.title = title;
  refreshChrome();
  closeNav();
  view.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}

/* ---------- events ---------- */

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

document.addEventListener("click", async (e) => {
  const copyBtn = e.target.closest("[data-copy]");
  if (copyBtn) {
    const fig = document.getElementById(copyBtn.dataset.copy);
    const code = fig?.querySelector("pre code");
    if (code) {
      const ok = await copyText(code.textContent);
      copyBtn.textContent = ok ? "Copied" : "Ctrl+C";
      copyBtn.classList.toggle("copied", ok);
      setTimeout(() => {
        copyBtn.textContent = "Copy";
        copyBtn.classList.remove("copied");
      }, 1600);
    }
    return;
  }

  const opt = e.target.closest(".opt");
  if (opt) {
    const quiz = opt.closest(".quiz");
    if (quiz && quiz.dataset.answered !== "1") {
      quiz.dataset.answered = "1";
      const correct = Number(quiz.dataset.answer);
      const chosen = Number(opt.dataset.i);
      quiz.querySelectorAll(".opt").forEach((b) => {
        b.disabled = true;
        if (Number(b.dataset.i) === correct) b.classList.add("correct");
      });
      if (chosen !== correct) opt.classList.add("wrong");
      const why = quiz.querySelector(".why");
      if (why) why.hidden = false;
    }
    return;
  }

  const solBtn = e.target.closest("[data-solution]");
  if (solBtn) {
    const panel = document.getElementById(solBtn.dataset.solution);
    if (panel) {
      panel.hidden = !panel.hidden;
      solBtn.setAttribute("aria-expanded", String(!panel.hidden));
      solBtn.textContent = panel.hidden ? "Show solution" : "Hide solution";
    }
    return;
  }

  const doneBtn = e.target.closest("[data-complete]");
  if (doneBtn) {
    const id = doneBtn.dataset.complete;
    if (progress.has(id)) progress.delete(id);
    else progress.add(id);
    saveProgress();
    const on = progress.has(id);
    doneBtn.setAttribute("aria-pressed", String(on));
    doneBtn.textContent = on ? "Completed ✓" : "Mark lesson complete";
    refreshChrome();
    return;
  }

  if (e.target.closest("#resetBtn")) {
    if (window.confirm("Clear all lesson progress on this device?")) {
      progress = new Set();
      saveProgress();
      refreshChrome();
      route();
    }
    return;
  }

  if (e.target.closest("#menuBtn")) {
    mobileNavOpen = !mobileNavOpen;
    document.body.classList.toggle("nav-open", mobileNavOpen);
    $("#menuBtn")?.setAttribute("aria-expanded", String(mobileNavOpen));
    return;
  }

  if (e.target.closest("#scrim")) closeNav();

  const link = e.target.closest("a[href^='#/']");
  if (link && mobileNavOpen) closeNav();
});

document.addEventListener("input", (e) => {
  if (e.target.id === "search") {
    searchQuery = e.target.value;
    buildNav();
  }
});

document.addEventListener("keydown", (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");

  if (e.key === "/" && !typing) {
    e.preventDefault();
    $("#search")?.focus();
    return;
  }
  if (e.key === "Escape" && document.activeElement?.id === "search") {
    document.activeElement.value = "";
    searchQuery = "";
    buildNav();
    document.activeElement.blur();
    return;
  }
  if (typing) return;

  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    const pos = ALL.findIndex((x) => x.l.id === current.lid);
    if (pos === -1) return;
    const target = e.key === "ArrowRight" ? ALL[pos + 1] : ALL[pos - 1];
    if (target) location.hash = `#/lesson/${target.m.id}/${target.l.id}`;
  }
});

window.addEventListener("hashchange", route);

/* ---------- boot ---------- */

loadProgress();
const initialSearch = $("#search");
if (initialSearch) initialSearch.setAttribute("aria-label", "Search lessons");
route();
