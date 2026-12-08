# CS 214 — Content Spec

This file is the contract for every file in `content/`. The renderer in `app.js`
depends on these exact field names. Do not add fields the renderer does not know.

## Hard rules

- **Python 3.10+, standard library only.** No numpy, no PIL, no pandas, no pip installs.
- Every code sample must be **complete and runnable** as shown, deterministic, and print
  real output from an `if __name__ == "__main__":` demo. No `...`, no "rest omitted".
- Every code sample must be **medically plausible** and technically correct. Use DICOM/MRI
  vocabulary accurately: Study/Series/SOP Instance UID, modality `MR`, TR, TE, slice
  thickness, matrix 512×512, 12-bit pixel intensities (0–4095), window/level, k-space,
  SNR, receive coils, PACS, modality worklist. Hounsfield units belong to CT, not MR.
- Audience: second-year CS student who knows Python basics (loops, functions, lists,
  dicts, classes) but has never studied algorithms. They work as an MRI technologist,
  so radiology framing is a teaching aid, not decoration: the data structure should be
  the thing the hospital actually needs.
- No invented citations, statistics, salaries, or medical claims.

## Module object

```js
export default {
  id: "m03",                    // must equal the filename prefix
  number: 3,
  title: "Hash Tables & the Patient Index",
  tagline: "One sentence on what the module is really about.",
  hours: 5,
  theme: "One sentence tying the module to the MRI department.",
  prereqs: "Module 1 (Big-O) helps, but this module is self-contained.",
  objectives: [                 // 3–5, start with a verb
    "Explain how a hash function turns a StudyInstanceUID into a bucket index.",
    "Implement a chained hash table from scratch and measure its load factor.",
    "Use dict/set to build a patient → studies index in one pass."
  ],
  lessons: [ /* exactly 3 lesson objects */ ],
  lab: {                        // optional but preferred
    title: "Build the study index",
    brief: "Two or three sentences of brief.",
    steps: [{ title: "Step name", text: "What to do and what to expect." }],
    code: { filename: "lab_index.py", caption: "Starter for the lab.", source: `...` }
  }
};
```

## Lesson object

```js
{
  id: "m03-l2",                 // "<module id>-l<1|2|3>"
  title: "Counting Modalities in One Pass",
  minutes: 30,
  summary: "One sentence, shown in the sidebar and in search results.",
  body: [ /* blocks, see below — 600–900 words total */ ],
  code: {                       // the "reference program" shown after the prose
    filename: "frequency_map.py",
    caption: "Why the caption matters: one line naming the idea to notice.",
    source: `...complete runnable program...`
  },
  quiz: [                       // 2–3 questions
    { q: "Question?", options: ["A", "B", "C", "D"], answer: 0, why: "Why A is right and the others are not." }
  ],
  exercise: {
    title: "Short imperative title",
    prompt: "One paragraph setting the task in the MRI context.",
    tasks: ["Concrete sub-task", "Concrete sub-task", "Concrete sub-task"],
    starter: `# starter skeleton the student types and fills in\n`,
    solution: `# complete working solution\n`,
    expected: "The exact lines the correct program should print."
  },
  takeaways: ["Three to five one-sentence claims worth remembering."]
}
```

## Body blocks

Only these block types exist. `text`, `items`, `head`, `rows` support inline markdown:
`` `code` ``, `**bold**`, `*italic*`, `[label](https://url)`.

```js
{ t: "p", text: "Paragraph." }
{ t: "h", text: "Sub-heading inside the lesson" }
{ t: "ul", items: ["Point one", "Point two"] }
{ t: "ol", items: ["Step one", "Step two"] }
{ t: "note", kind: "tip" | "warn" | "info" | "mri", title: "Short title", text: "Body." }
{ t: "table", head: ["Operation", "Cost"], rows: [["append", "O(1) amortized"]] }
{ t: "code", filename: "snippet.py", code: "print('hi')", caption: "Optional caption." }
{ t: "quote", text: "Quoted line.", by: "Attribution" }
```

`kind: "mri"` is the radiology bridge: use 1–3 per lesson, never more.

## Writing style

- Open with a concrete hospital situation, then name the abstraction.
- Explain the *intuition* before the formal definition, then the cost, then the code.
- Comments in code explain **why**, not "this is a for loop".
- Name the failure mode: what breaks at scale, on bad input, or when the data is adversarial.
- End prose with the trade-off in one sentence the student could say out loud in an interview.
- Tie back to a previous module at least once ("you met this queue in module 4").
- Vary the radiology anchors: worklists, PACS retrieval, protocol names, coil selection,
  contrast timing, dose tracking, scanner throughput, report text, image masks.

## Reference lesson (abbreviated — match this shape and density)

```js
{
  id: "m03-l1",
  title: "What a Dictionary Actually Does",
  minutes: 30,
  summary: "Hash, bucket, collision, resize: the four ideas behind every Python dict.",
  body: [
    { t: "p", text: "At 03:40 the night tech needs the prior study for **MR 77120**. The PACS viewer answers before the mouse button comes back up. That is not magic; it is a hash table turning a long UID into a small number." },
    { t: "p", text: "A hash function maps a key to an integer. The table takes that integer modulo its capacity to choose a bucket." },
    { t: "note", kind: "mri", title: "Why UIDs are long", text: "A DICOM `StudyInstanceUID` is a dotted decimal string up to 64 characters. Comparing strings is slow; comparing small integers is not." },
    { t: "table", head: ["Operation", "Average", "Worst"], rows: [["lookup", "O(1)", "O(n)"], ["insert", "O(1)", "O(n)"]] },
    { t: "h", text: "Collisions are normal" },
    { t: "p", text: "Two UIDs can land in the same bucket. Chaining stores a list per bucket; open addressing probes for the next free slot. Python uses open addressing with perturbed probing." }
  ],
  code: { filename: "hash_probe.py", caption: "Watch the load factor cross 0.75 and the table grow.", source: `...` },
  quiz: [{ q: "What does the load factor measure?", options: ["Keys divided by buckets", "..."], answer: 0, why: "..." }],
  exercise: { /* ... */ },
  takeaways: ["Average O(1) assumes a good hash and a bounded load factor.", "Worst case O(n) is real: adversarial keys can collide."]
}
```

## File ownership

Create only the files you are assigned. Never edit `app.js`, `styles.css`,
`index.html`, `content/index.js`, or another agent's module. Report the exact
files you created and the Python you actually ran.
