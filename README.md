# CS 214 — Algorithms & Data Structures for Medical Imaging

A university-style algorithms course taught through MRI and radiology, built as a
static site that deploys to GitHub Pages with no build step, no dependencies and
no server.

Eleven modules, thirty-three lessons, three capstones. Every lesson has a complete
Python program you type yourself, a quiz, an exercise and a solution. Everything
uses the Python standard library only.

## Run it locally

Any static server works. With Python (already required for the course):

```bash
python -m http.server 4173
# open http://127.0.0.1:4173/
```

Or with Bun, which the repo also supports:

```bash
bun run dev        # http://127.0.0.1:4173/
```

Open the folder in VS Code and the course content sits next to the code you are
typing.

## Publish on GitHub Pages

**Option A — GitHub Actions (recommended).** The workflow in
`.github/workflows/pages.yml` is already configured.

1. Create a repository and push this folder to the `main` branch.
2. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push again (or run the workflow from the **Actions** tab). The site appears at
   `https://<your-username>.github.io/<repo-name>/`.

**Option B — deploy from a branch.** **Settings → Pages → Source: Deploy from a
branch → `main` / (root)**. The site is plain static files, so this works too.
`.nojekyll` is included so GitHub serves the `content/` folder untouched.

All links are relative and routing is hash-based (`#/lesson/m03/m03-l2`), so the
site works from a repository subpath without rewrites.

## What is in here

```
index.html            app shell
styles.css            the visual system
app.js                hash router, renderer, quizzes, progress (localStorage)
content/              the course, one file per module
  start.js            start-here page, syllabus copy, 14-week plan, FAQ
  m01…m11             modules
  projects.js         the three capstones, including their full source
code/                 generated: every lesson program as a real .py file
projects/             generated: the capstone projects as runnable folders
tools/
  serve.js            tiny static server
  validate-content.js schema check for every module
  build-code-files.js regenerates code/ and projects/, byte-compiles every file
CONTENT_SPEC.md       the content schema and writing bar
```

## Working on the course

```bash
bun run validate   # structural check: ids, quizzes, exercises, code blocks
bun run code       # regenerate code/ and projects/ from content/, then py_compile
bun run dev        # local preview
```

`content/` is the single source of truth. Never hand-edit `code/` or `projects/`
— they are generated so the site and the repository can never drift apart.

## Using the course

1. Work through modules 1–10 in order, one lesson per sitting.
2. Type every program from a blank file. Run it. Break it on purpose.
3. Do the exercise before revealing the solution.
4. Build the three capstones; they are the portfolio pieces.
5. Module 11 covers interviews, GitHub and what to learn next.

Python 3.10+ is required. No packages to install.

## A note on the medical content

The radiology scenarios are teaching devices. They use real DICOM and MRI
vocabulary (Study/Series/SOP Instance UIDs, TR/TE, 12-bit intensities, ROI,
window/level) at the level a technologist already knows, but the datasets are
synthetic and nothing here is clinical software or medical advice.
