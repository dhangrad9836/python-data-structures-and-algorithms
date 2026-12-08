export default {
  id: "m01",
  number: 1,
  title: "Complexity & the Shape of Data",
  tagline:
    "Learn to predict what a program will cost before you run it  -  on forty slices and on forty thousand.",
  hours: 6,
  theme:
    "A scanner produces more data every year. The programs that survive are the ones whose cost grows slowly enough that next year's protocol still runs before the patient leaves.",
  prereqs:
    "Basic Python: loops, functions, lists and dicts. No maths beyond arithmetic and the idea of doubling.",
  objectives: [
    "Count the primitive operations an algorithm performs and express that count as a function of n.",
    "Read a loop nest and predict whether it is O(n), O(n log n) or O(n²) without running it.",
    "Explain why appending to a Python list is amortised O(1) while inserting at the front is O(n).",
    "Benchmark two implementations honestly, and say what the numbers do and do not prove.",
  ],
  lessons: [
    {
      id: "m01-l1",
      title: "Counting Work, Not Seconds",
      minutes: 30,
      summary:
        "Big-O is a prediction about growth. Count the steps once and stop guessing from a stopwatch.",
      body: [
        {
          t: "p",
          text: "At 03:12 a tech loads a 4,000-slice MR angiogram. The viewer needs 40 seconds to build the thumbnail strip. Last week the same viewer opened a 40-slice knee in under a second. Nothing changed in the code, the workstation is the same, and yet the program went from instant to unusable. That is not a bug report about speed. It is a bug report about **growth**.",
        },
        {
          t: "p",
          text: "Timing tells you how long something took on one machine, with one Python build, on one afternoon. Complexity tells you how the work changes when the input gets bigger. Forty slices to 4,000 is a hundredfold increase in data. If the work grows with the square of the slice count, the work grows **ten thousandfold**. That is the whole story behind the 40-second thumbnail strip.",
        },
        { t: "h", text: "Count the steps, not the microseconds" },
        {
          t: "p",
          text: "Pick a small unit of work and count it. Reading a list element is one step. Comparing two strings is one step. Adding two integers is one step. The absolute number will not match your CPU, and it does not need to: we care about how the count changes as `n` grows.",
        },
        {
          t: "table",
          head: ["Routine", "What it does with n slices", "Steps"],
          rows: [
            ["`first_slice(s)`", "reads one element", "1"],
            ["`sum_slices(s)`", "visits each slice once", "n"],
            ["`halve_search(s)`", "throws away half each pass", "log₂ n"],
            ["`every_pair(s)`", "compares each slice with each slice", "n²"],
          ],
        },
        {
          t: "p",
          text: "Notice what the table does **not** contain: seconds, milliseconds, or a CPU model. It contains a shape. Once you have the shape, a benchmark tells you the constant in front of it, and the two together answer the real question: will this still run when the study doubles?",
        },
        {
          t: "note",
          kind: "mri",
          title: "Why 4,000 slices is the number that matters",
          text: "A routine brain is around 25 slices. A high-resolution 3D acquisition can be 4,000 or more, and a 4D flow series multiplies that again. Code that is quadratic in the slice count is fine on the brain and catastrophic on the 3D study  -  which is exactly the exam that arrives at 03:00.",
        },
        { t: "h", text: "The five shapes you will meet every week" },
        {
          t: "table",
          head: ["Growth", "Name", "An MRI example"],
          rows: [
            ["O(1)", "constant", "look up a study by its UID in a dict"],
            ["O(log n)", "logarithmic", "binary search a sorted dose table"],
            ["O(n)", "linear", "compute the mean intensity of every slice"],
            ["O(n log n)", "linearithmic", "sort the worklist by acquisition time"],
            ["O(n²)", "quadratic", "compare every study with every other study"],
          ],
        },
        {
          t: "p",
          text: "When you write `3n² + 40n + 7`, only the fastest-growing term survives. At n = 10,000 the quadratic term is 300,000,000 steps while the linear term is 400,000  -  the small term is not zero, it is simply not the thing that decides whether the program finishes. Dropping constants and lower terms gives **O(n²)**, which is a statement about the ceiling, not about the exact count.",
        },
        {
          t: "p",
          text: "Three symbols, one sentence each. **Big-O** is an upper bound: the work grows no faster than this. **Big-Omega** is a lower bound: it grows at least this fast. **Big-Theta** is both: this is the tight shape. In practice engineers say Big-O and mean Theta, because the interesting claim is the tight one.",
        },
        {
          t: "p",
          text: "Complexity also has a direction. An algorithm can be fast in the best case and quadratic in the worst, and the worst case is what the 3 a.m. worklist delivers. When you read a complexity claim, ask three things: which case it describes, whether it is amortised, and which input makes it fail. Sorting is the classic example: nearly sorted data is fast, reverse sorted data is the test that matters.",
        },
        {
          t: "note",
          kind: "tip",
          title: "The projection habit",
          text: "Before you deploy anything that loops over studies, multiply the inner work by the largest study you expect next year. If the answer is in the hundreds of millions, you already know it will not fit in an interactive viewer.",
        },
        {
          t: "p",
          text: "The program below counts steps for four routines built from the same eight slices, then projects the counts to 100, 1,000, 4,000 and 10,000. The last row is the reason this module exists: 100,000,000 steps for a single pass over a large study. Read the table before you read the code, then run it and change the numbers.",
        },
      ],
      code: {
        filename: "growth_lab.py",
        caption:
          "The counted column and the projected column agree at small n; only one of them can be printed at n = 10,000.",
        source: String.raw`"""growth_lab.py  -  count operations instead of staring at a stopwatch.

Run: python growth_lab.py
"""

from __future__ import annotations


def steps_constant(data: list[int]) -> int:
    """Touch the first slice label once, whatever n is."""
    return 1 if data else 0


def steps_linear(data: list[int]) -> int:
    """One unit of work per slice."""
    steps = 0
    for _ in data:
        steps += 1
    return steps


def steps_n_log_n(data: list[int]) -> int:
    """One full pass for every time the remaining width halves."""
    n = len(data)
    steps = 0
    width = n
    while width > 0:
        for _ in range(n):
            steps += 1
        width //= 2
    return steps


def steps_quadratic(data: list[int]) -> int:
    """Every slice against every other slice."""
    steps = 0
    for _ in range(len(data)):
        for _ in range(len(data)):
            steps += 1
    return steps


def projected(n: int) -> dict[str, int]:
    """Closed forms, so the 10,000-slice row does not take an hour to print."""
    return {
        "constant": 1,
        "linear": n,
        "n log n": n * n.bit_length(),
        "quadratic": n * n,
    }


def main() -> None:
    print("Growth of work, not of wall-clock time\n")
    print(f"{'n':>8}  {'O(1)':>10}  {'O(n)':>10}  {'O(n log n)':>12}  {'O(n^2)':>16}")
    for n in (100, 1_000, 4_000, 10_000):
        row = projected(n)
        print(
            f"{n:>8,}  {row['constant']:>10,}  {row['linear']:>10,}"
            f"  {row['n log n']:>12,}  {row['quadratic']:>16,}"
        )

    sample = list(range(8))
    print("\nThe same functions, actually run on 8 slices:")
    print(f"  constant  {steps_constant(sample):>6,}")
    print(f"  linear    {steps_linear(sample):>6,}")
    print(f"  n log n   {steps_n_log_n(sample):>6,}")
    print(f"  quadratic {steps_quadratic(sample):>6,}")

    print("\n16,000,000 steps is already seconds in pure Python.")
    print("At 20,000 slices the same quadratic loop needs 400,000,000 steps.")


if __name__ == "__main__":
    main()
`,
      },
      quiz: [
        {
          q: "A routine halves the remaining data on every pass. What is its growth?",
          options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
          answer: 1,
          why: "Halving is the signature of a logarithm: 1,024 → 512 → 256 takes ten passes, so doubling n adds one pass. Binary search and balanced-tree lookups have this shape.",
        },
        {
          q: "An algorithm performs `3n² + 40n + 7` steps. Which statement is correct?",
          options: [
            "It is O(n) because 40n is the largest coefficient.",
            "It is O(n²) because the n² term dominates as n grows.",
            "It is O(n² + n) and the +7 matters.",
            "The growth cannot be described without measuring seconds.",
          ],
          answer: 1,
          why: "Constants and lower-order terms are dropped: 3n² dominates 40n + 7 for large n, so the growth is quadratic. The constant 3 still matters for the wall-clock time, which is why lesson 3 measures it.",
        },
        {
          q: "Which question can Big-O NOT answer?",
          options: [
            "Will this still be usable when the study is ten times larger?",
            "Which of two algorithms scales better?",
            "How many milliseconds this takes on my workstation?",
            "Where is the work concentrated as the input grows?",
          ],
          answer: 2,
          why: "Big-O hides constants, cache behaviour and I/O. A 100-step O(1) routine can be slower than a 10-step O(log n) one at small n. For milliseconds you need a benchmark  -  the subject of lesson 3.",
        },
      ],
      exercise: {
        title: "Add a logarithmic routine and find the quadratic cut-off",
        prompt:
          "Two small extensions make the growth table tell a story. Add a routine that counts how many times you can halve n before it reaches zero, and a search that finds the first n whose quadratic step count passes one million. Both answers should appear instantly, even though the quadratic work they describe is far too large to run.",
        tasks: [
          "Implement `steps_logarithmic(n)` by halving a width until it is zero and counting the passes. Do not use `math.log2`.",
          "Implement `first_n_over(limit)` by walking n upward until `n * n` is greater than the limit.",
          "Predict both answers before running, then compare. Which one surprised you, and why?",
        ],
        starter: String.raw`"""Exercise starter: add a logarithmic routine and a cut-off search.

Run: python exercise_starter.py
"""

from __future__ import annotations


def steps_logarithmic(n: int) -> int:
    """Halve n until nothing is left. Return the number of halvings."""
    # TODO: while a width is still greater than zero, count it and halve it
    return 0


def first_n_over(limit: int) -> int:
    """Smallest n whose quadratic step count (n * n) is greater than limit."""
    # TODO: walk n upward until n * n is greater than the limit
    return 0


print("halvings to empty 4,096 slices:", steps_logarithmic(4_096))
print("first n where n^2 exceeds 1,000,000:", first_n_over(1_000_000))
`,
        solution: String.raw`"""Exercise solution: a logarithmic count and the quadratic cut-off.

Run: python exercise_solution.py
"""

from __future__ import annotations


def steps_logarithmic(n: int) -> int:
    """Halve n until nothing is left. Return the number of halvings."""
    steps = 0
    width = n
    while width > 0:
        steps += 1
        width //= 2
    return steps


def first_n_over(limit: int) -> int:
    """Smallest n whose quadratic step count (n * n) is greater than limit."""
    n = 1
    while n * n <= limit:
        n += 1
    return n


print("halvings to empty 4,096 slices:", steps_logarithmic(4_096))
print("first n where n^2 exceeds 1,000,000:", first_n_over(1_000_000))
`,
        expected:
          "halvings to empty 4,096 slices: 13\nfirst n where n^2 exceeds 1,000,000: 1001",
      },
      takeaways: [
        "Count primitive steps as a function of n; the shape transfers between machines, the milliseconds do not.",
        "Drop constants and lower-order terms to name the growth, but keep them in mind for small inputs.",
        "1,024 → 512 → 256 is ten passes: halving means logarithmic, and that is the cheapest useful growth after constant.",
        "Quadratic work on a 4,000-slice study is 16 million steps; on 20,000 slices it is 400 million.",
      ],
    },
    {
      id: "m01-l2",
      title: "Loops, Halves and Hidden Costs",
      minutes: 30,
      summary:
        "Three rules for reading a loop nest, plus the Python operations that quietly cost O(n) inside them.",
      body: [
        {
          t: "p",
          text: "A worklist script ran fine in testing for three months. Then a Monday with 5,000 studies arrived and it took ninety seconds. The code had not changed. The data had. Somewhere inside two nested loops sat a membership test against a list, and that test walked the whole list every time. Nothing in the source looks expensive; the cost is hiding in the standard library's alphabet.",
        },
        { t: "h", text: "Three rules for reading a loop" },
        {
          t: "ol",
          items: [
            "**Sequential loops add.** Two loops one after another cost the sum of their work, so O(n) + O(n) is still O(n).",
            "**Nested loops multiply.** A loop over studies containing a loop over series is O(studies × series). Three levels deep is cubic, and cubic is almost always a design mistake.",
            "**Halving means logarithmic.** If each pass throws away half of what remains, n = 4,096 needs 13 passes, not 4,096.",
          ],
        },
        {
          t: "p",
          text: "Most real code is a mix. `for study in studies:` (linear) containing `for series in study.series:` (linear in that study's series) is O(total series), not O(n²)  -  the second loop runs over a different collection. The trap is a second loop over the **same** collection, or a membership test that scans the result list you are building.",
        },
        {
          t: "table",
          head: ["Python operation", "Cost", "Why"],
          rows: [
            ["`items[i]`", "O(1)", "array index arithmetic"],
            ["`items.append(x)`", "O(1) amortised", "occasional doubling, averaged out"],
            ["`items.pop()`", "O(1)", "shrinks the size"],
            ["`items.insert(0, x)`", "O(n)", "every later element shifts right"],
            ["`x in items` (list)", "O(n)", "walks until it finds a match"],
            ["`d[key]` (dict)", "O(1) average", "hash table, module 3"],
            ["`items[a:b]`", "O(b − a)", "copies the slice"],
            ["`s += chunk` in a loop", "O(n²) total", "strings are immutable; each += copies"],
          ],
        },
        {
          t: "note",
          kind: "mri",
          title: "The 5,000-result PACS query",
          text: "A query that returns every study for a common surname gives you thousands of rows. The viewer de-duplicates them before drawing the list. Do that with a list membership test and the UI freezes for a second per screen; do it with a set and it is invisible.",
        },
        { t: "h", text: "The hidden quadratic in plain sight" },
        {
          t: "p",
          text: "The pattern below is the one to memorise, because it appears in code reviews constantly: an accumulator list, and an `if x not in accumulator` check inside a nested loop. The check is linear, the loop is linear, and together they are quadratic. The fix is one extra line and one extra data structure.",
        },
        {
          t: "code",
          filename: "the_pattern.py",
          code: String.raw`protocols: list[str] = []
for study in studies:
    for series in study.series:
        if series.protocol not in protocols:   # walks the list every time
            protocols.append(series.protocol)

# linear alternative: a set answers "have I seen this?" in O(1) average
seen: set[str] = set()
for study in studies:
    for series in study.series:
        if series.protocol not in seen:
            seen.add(series.protocol)`,
          caption:
            "Same output, same order of first appearance, one operation changed. Lesson 3 of module 3 turns this into a proper index.",
        },
        {
          t: "p",
          text: "A dictionary has two different linear operations hiding behind similar syntax. `key in d` is O(1) average because it hashes the key, but `value in d.values()` is O(n) because it scans every value. Reading the source is not enough; you have to know what the container is actually doing with the expression.",
        },
        {
          t: "p",
          text: "Space is the other half of the trade. The set costs O(distinct protocols) memory to remove an O(n²) time cost. That is almost always a good trade  -  a few hundred strings for a second of latency  -  but it is a trade, not free magic. On a 40-million-pixel volume, a full copy of the image in a second data structure is not a trade you can make casually.",
        },
        {
          t: "note",
          kind: "warn",
          title: "A set does not preserve order",
          text: "If the UI must show protocols in the order they were first seen, keep the list for order and the set for membership. Iterating a set gives you an arbitrary order, which is fine for a filter and wrong for a report.",
        },
        {
          t: "p",
          text: "The program below measures the two versions on the same 2,000 UIDs, counting comparisons rather than seconds, so the ratio is a property of the algorithm rather than of this laptop. At 5,000 studies the pairwise scan needs 12.5 million comparisons. The set needs five thousand.",
        },
      ],
      code: {
        filename: "cost_audit.py",
        caption:
          "Same duplicate hits, four orders of magnitude fewer steps. The ratio is what transfers to the 3 a.m. worklist.",
        source: String.raw`"""cost_audit.py  -  the same question asked two ways, with the steps counted.

A night-shift script has to answer: "has this StudyInstanceUID already been
queued?" One implementation compares every study with every other study.
The other remembers what it has seen.

Run: python cost_audit.py
"""

from __future__ import annotations

UID_COUNT = 2_000
UNIQUE_IDS = 1_200


def build_uids() -> list[str]:
    """Synthetic UIDs, deterministic, with 800 repeats near the end."""
    return [f"1.2.840.113619.2.55.3.{i % UNIQUE_IDS}" for i in range(UID_COUNT)]


def find_duplicates_pairs(uids: list[str]) -> tuple[int, int]:
    """Compare every pair. Returns (duplicate hits, comparisons)."""
    hits = 0
    comparisons = 0
    for i in range(len(uids)):
        for j in range(i + 1, len(uids)):
            comparisons += 1
            if uids[i] == uids[j]:
                hits += 1
    return hits, comparisons


def find_duplicates_set(uids: list[str]) -> tuple[int, int]:
    """Remember what has been seen. Returns (duplicate hits, checks)."""
    seen: set[str] = set()
    hits = 0
    checks = 0
    for uid in uids:
        checks += 1
        if uid in seen:
            hits += 1
        else:
            seen.add(uid)
    return hits, checks


def main() -> None:
    uids = build_uids()

    pair_hits, comparisons = find_duplicates_pairs(uids)
    set_hits, checks = find_duplicates_set(uids)

    print(f"{len(uids):,} UIDs, {UNIQUE_IDS:,} distinct values\n")
    print(f"pairwise scan : {pair_hits:,} hits | {comparisons:,} comparisons")
    print(f"set scan      : {set_hits:,} hits | {checks:,} membership checks")
    print(f"ratio         : {comparisons / checks:,.1f}x fewer steps")
    print("\nAt 5,000 UIDs the pairwise scan needs 12,497,500 comparisons.")
    print("The set needs 5,000. That is the whole lesson.")


if __name__ == "__main__":
    main()
`,
      },
      quiz: [
        {
          q: "A function loops over all studies, and inside that loops over all series of that study, then over all images of that series. What is the growth?",
          options: [
            "O(n) where n is the number of studies",
            "O(total images), because each image is visited once",
            "O(n³) in the number of studies, always",
            "O(log n) because the loops are nested",
          ],
          answer: 1,
          why: "Nested loops multiply *their own* collections, so the cost is studies × series × images  -  which is exactly the total number of images. It is linear in the data that is actually visited. This is the distinction that separates a scary-looking loop nest from a genuinely cubic algorithm.",
        },
        {
          q: "Why is `items.insert(0, x)` O(n) while `items.append(x)` is O(1) amortised?",
          options: [
            "Insert has to shift every existing element one slot to the right.",
            "Append is faster because Python special-cases the number zero.",
            "Insert allocates a new list every time; append does not.",
            "Both are O(n); the documentation is simplifying.",
          ],
          answer: 0,
          why: "A dynamic array stores elements contiguously, so a gap at the front can only be made by moving everything. Append writes at the end; when the block is full it doubles and copies, and those copies average out to O(1) per append.",
        },
        {
          q: "You replace `if uid not in seen_list` with `if uid not in seen_set`. What did you pay?",
          options: [
            "Nothing at all; sets are free.",
            "Memory for the set, plus losing insertion order.",
            "Correctness: sets can miss duplicates.",
            "A one-time O(n²) cost at startup.",
          ],
          answer: 1,
          why: "The set stores extra hashes and buckets, and it does not preserve insertion order. In exchange, membership drops from O(n) to O(1) average. If order matters, keep a list alongside the set.",
        },
      ],
      exercise: {
        title: "Kill the quadratic duplicate check",
        prompt:
          "The night worklist occasionally receives the same exam twice: same accession, same date. `first_repeat_slow` finds it by comparing every pair, which is correct and quadratic. Rewrite it as a single pass that remembers what it has already seen, and keep the return value identical  -  the **first** exam that repeats, not the last.",
        tasks: [
          "Implement `first_repeat_fast` using a set of seen exams.",
          "Confirm both functions return the same exam for the sample list.",
          "Explain in a comment why the fast version still returns the first repeat even though a set has no order.",
        ],
        starter: String.raw`"""Exercise starter: find the first repeated exam without comparing every pair.

Run: python exercise_starter.py
"""

from __future__ import annotations

Exam = tuple[str, str]


def first_repeat_slow(exams: list[Exam]) -> Exam | None:
    """Compare every pair of exams. Already correct, already quadratic."""
    for i in range(len(exams)):
        for j in range(i + 1, len(exams)):
            if exams[i] == exams[j]:
                return exams[i]
    return None


def first_repeat_fast(exams: list[Exam]) -> Exam | None:
    """One pass: remember each exam you have already seen."""
    # TODO: use a set of seen exams and return the first one that is already there
    return None


exams: list[Exam] = [
    ("MR-1041", "2026-02-03"),
    ("MR-1042", "2026-02-03"),
    ("MR-1043", "2026-02-04"),
    ("MR-1041", "2026-02-03"),
]

print("slow scan finds:", first_repeat_slow(exams))
print("fast scan finds:", first_repeat_fast(exams))
`,
        solution: String.raw`"""Exercise solution: first repeated exam in one pass.

Run: python exercise_solution.py
"""

from __future__ import annotations

Exam = tuple[str, str]


def first_repeat_slow(exams: list[Exam]) -> Exam | None:
    """Compare every pair of exams. Already correct, already quadratic."""
    for i in range(len(exams)):
        for j in range(i + 1, len(exams)):
            if exams[i] == exams[j]:
                return exams[i]
    return None


def first_repeat_fast(exams: list[Exam]) -> Exam | None:
    """One pass: remember each exam you have already seen."""
    seen: set[Exam] = set()
    for exam in exams:
        if exam in seen:
            return exam
        seen.add(exam)
    return None


exams: list[Exam] = [
    ("MR-1041", "2026-02-03"),
    ("MR-1042", "2026-02-03"),
    ("MR-1043", "2026-02-04"),
    ("MR-1041", "2026-02-03"),
]

print("slow scan finds:", first_repeat_slow(exams))
print("fast scan finds:", first_repeat_fast(exams))
`,
        expected:
          "slow scan finds: ('MR-1041', '2026-02-03')\nfast scan finds: ('MR-1041', '2026-02-03')",
      },
      takeaways: [
        "Sequential loops add, nested loops multiply, and halving gives log n.",
        "The expensive part is often a library call inside the loop, not the loop itself.",
        "`x in list` is O(n); `x in set` is O(1) average  -  the difference is a data structure, not syntax.",
        "Every time-for-space trade should be stated out loud, including its memory cost.",
      ],
    },
    {
      id: "m01-l3",
      title: "Benchmarking Without Lying to Yourself",
      minutes: 30,
      summary:
        "perf_counter, warm-up, repeat-and-min, and why the asymptotic winner can lose at n = 40.",
      body: [
        {
          t: "p",
          text: "You have two implementations. One is O(n) with a heavy constant, the other is O(n²) with a tiny one. On the 40-slice test study the quadratic version wins, and someone ships it. Eighteen months later the 3D protocol arrives and the same code takes a minute. The benchmark was not wrong. It was answering a question nobody had asked.",
        },
        { t: "h", text: "A benchmark is an experiment, not a stopwatch" },
        {
          t: "ol",
          items: [
            "**Fix the input.** Generate it once, from a seed or a formula, and reuse it. If every run builds a different list, you are measuring the generator.",
            "**Warm up.** The first call pays for imports, caches and lazy initialisation. Run it once and throw the result away.",
            "**Repeat and take the minimum.** Noise only adds time, so the fastest run is the closest to the true cost. Report a few repetitions, not one.",
            "**Change one thing.** If you change the algorithm and the data at once, you have learned nothing.",
            "**Check the answer.** A fast function that returns the wrong sum is a bug, not an optimisation.",
          ],
        },
        {
          t: "p",
          text: "Use `time.perf_counter()`, not `time.time()`. `perf_counter` is monotonic and has the highest resolution the platform offers; `time.time()` can jump backwards when the system clock is adjusted, which is exactly the kind of nonsense you do not want in a measurement.",
        },
        {
          t: "code",
          filename: "harness.py",
          code: String.raw`import time

def timed(fn, repeat: int = 5) -> tuple[object, float]:
    result = None
    best_ms = float("inf")
    for _ in range(repeat):
        start = time.perf_counter()
        result = fn()
        best_ms = min(best_ms, (time.perf_counter() - start) * 1000)
    return result, best_ms`,
          caption:
            "Seven lines that make a measurement repeatable. Reuse this harness in the exercise.",
        },
        {
          t: "p",
          text: "Report the unit and the spread. A number without its setup is folklore: 'the integral query takes 1.5 ms' means nothing until you say it was 10,000 queries on a 512 x 512 image. Write the input size, the repeat count and the machine in a comment above the benchmark, because future-you will not remember any of it.",
        },
        {
          t: "note",
          kind: "tip",
          title: "Minutes, not microseconds",
          text: "If the slow version takes under a millisecond, do not trust the difference. Scale the input up until both versions take at least ten milliseconds, then compare. Micro-benchmarks in Python measure the interpreter's mood.",
        },
        { t: "h", text: "Read a profile before you optimise" },
        {
          t: "p",
          text: "`cProfile` tells you where the time went, function by function. Run `python -m cProfile -s cumtime your_script.py` and read two columns: `tottime` is time inside the function itself, `cumtime` includes everything it called. The function you suspect is often not the one at the top, because the expensive work is usually one level down.",
        },
        { t: "h", text: "Three ways to sum a region of interest" },
        {
          t: "p",
          text: "A radiologist drags an ROI across a 512 × 512 image. Each mouse move recomputes the mean inside the rectangle. The obvious double loop costs one addition per pixel  -  10,000 additions for a 100 × 100 box, several times per second. The built-in `sum` over slices does the same arithmetic in C and is much faster, but it is still O(area).",
        },
        {
          t: "p",
          text: "The integral image changes the shape. Build a table where `prefix[y][x]` holds the sum of every pixel above and to the left of `(x, y)`. That build is O(rows × cols) once. After it, any rectangle sum costs four lookups, because the sum is `bottom-right − top-right − bottom-left + top-left`. The math is inclusion–exclusion, and the four corners are all you need.",
        },
        {
          t: "note",
          kind: "mri",
          title: "The interactive budget",
          text: "A viewer that redraws at 30 frames per second has about 33 milliseconds for everything in the frame, not just your query. An O(area) sum is fine for one ROI; it is not fine for twelve ROIs plus a histogram plus a window/level redraw. That is when the prefix table earns its memory.",
        },
        {
          t: "p",
          text: "The benchmark below checks that all three methods return the same number before it reports timings, because a benchmark without a correctness check is a race between two unknowns. Run it, then change the ROI to a tall narrow rectangle and see which method wins.",
        },
      ],
      code: {
        filename: "benchmark_roi.py",
        caption:
          "Measured on this machine the constants differ from yours; the printed `all three agree: True` must not.",
        source: String.raw`"""benchmark_roi.py  -  sum a region of interest three ways and time each one.

Wall-clock numbers depend on the machine; the ratios do not. Every approach
must return the same number, and the program checks that before reporting.

Run: python benchmark_roi.py
"""

from __future__ import annotations

import time

SIZE = 512
ROI = (200, 150, 340, 300)  # x0, y0, x1, y1 (x1 and y1 exclusive)


def build_phantom(size: int) -> list[list[int]]:
    """Deterministic 12-bit image: smooth background, bright disc, dark block."""
    grid: list[list[int]] = []
    for y in range(size):
        row: list[int] = []
        for x in range(size):
            value = 400 + (x * 7 + y * 13) % 120
            if (x - 300) ** 2 + (y - 220) ** 2 < 60**2:
                value = 3000
            elif 200 <= x < 260 and 300 <= y < 340:
                value = 120
            row.append(value)
        grid.append(row)
    return grid


def roi_sum_loop(grid: list[list[int]], roi: tuple[int, int, int, int]) -> int:
    """The obvious version: two loops over the rectangle."""
    x0, y0, x1, y1 = roi
    total = 0
    for y in range(y0, y1):
        for x in range(x0, x1):
            total += grid[y][x]
    return total


def roi_sum_slices(grid: list[list[int]], roi: tuple[int, int, int, int]) -> int:
    """Same complexity, less Python: sum each row slice, in C."""
    x0, y0, x1, y1 = roi
    return sum(sum(row[x0:x1]) for row in grid[y0:y1])


def build_integral(grid: list[list[int]]) -> list[list[int]]:
    """Integral image: prefix[y][x] is the sum of everything above and left."""
    height = len(grid)
    width = len(grid[0])
    prefix = [[0] * (width + 1) for _ in range(height + 1)]
    for y in range(height):
        row_sum = 0
        for x in range(width):
            row_sum += grid[y][x]
            prefix[y + 1][x + 1] = prefix[y][x + 1] + row_sum
    return prefix


def roi_sum_integral(prefix: list[list[int]], roi: tuple[int, int, int, int]) -> int:
    """Four lookups, whatever the rectangle size."""
    x0, y0, x1, y1 = roi
    return prefix[y1][x1] - prefix[y0][x1] - prefix[y1][x0] + prefix[y0][x0]


def timed(fn, repeat: int = 5):
    """Run several times and keep the best: scheduling noise only adds time."""
    result = None
    best_ms = float("inf")
    for _ in range(repeat):
        start = time.perf_counter()
        result = fn()
        elapsed_ms = (time.perf_counter() - start) * 1000
        best_ms = min(best_ms, elapsed_ms)
    return result, best_ms


def main() -> None:
    grid = build_phantom(SIZE)
    print(f"{SIZE} x {SIZE} phantom, ROI {ROI[0]},{ROI[1]} to {ROI[2]},{ROI[3]}")

    loop_sum, loop_ms = timed(lambda: roi_sum_loop(grid, ROI))
    slice_sum, slice_ms = timed(lambda: roi_sum_slices(grid, ROI))

    build_start = time.perf_counter()
    prefix = build_integral(grid)
    build_ms = (time.perf_counter() - build_start) * 1000

    queries = 10_000
    integral_sum = 0
    query_start = time.perf_counter()
    for _ in range(queries):
        integral_sum = roi_sum_integral(prefix, ROI)
    query_ms = (time.perf_counter() - query_start) * 1000

    print(f"sum = {loop_sum:,}\n")
    print(f"double loop          {loop_ms:8.2f} ms   O(area)")
    print(f"built-in sum         {slice_ms:8.2f} ms   O(area), in C")
    print(f"integral x{queries:,}       {query_ms:8.2f} ms   O(1) each, after a {build_ms:.1f} ms build")
    print(f"\nall three agree: {loop_sum == slice_sum == integral_sum}")
    print("For 1,000 ROIs the build is paid back 1,000 times.")


if __name__ == "__main__":
    main()
`,
      },
      quiz: [
        {
          q: "Why take the minimum of several timing runs instead of the average?",
          options: [
            "Noise only adds time, so the minimum is closest to the true cost.",
            "The minimum is always the median in Python.",
            "Averages hide correctness bugs.",
            "Because perf_counter is not monotonic.",
          ],
          answer: 0,
          why: "Scheduling, garbage collection and disk activity can only make a run slower. The fastest run is the least contaminated estimate. Report several runs so a reader can see the spread.",
        },
        {
          q: "An integral image makes an ROI sum O(1). What did it cost?",
          options: [
            "A one-time O(rows × cols) build and a table the size of the image.",
            "Nothing; it is free.",
            "It made each pixel read slower.",
            "It only works for square regions.",
          ],
          answer: 0,
          why: "You pay memory for an extra table (one row and column larger than the image) plus one linear build. After that each query is four lookups, which is why it wins for interactive use and loses for a single one-off query.",
        },
        {
          q: "Your O(n²) implementation beats an O(n) one on the 40-slice test data. What do you conclude?",
          options: [
            "The O(n) algorithm is wrong.",
            "Big-O is useless.",
            "The constant factor dominates at small n; test at production scale before choosing.",
            "Python cannot express O(n) code efficiently.",
          ],
          answer: 2,
          why: "Big-O describes growth, not speed at a specific n. A tiny constant can win at n = 40 and lose badly at n = 40,000. Choose on the growth and the largest input you expect, then measure.",
        },
      ],
      exercise: {
        title: "Add a row-prefix method and find its niche",
        prompt:
          "The integral image is the fastest query but needs a table the size of the image. A middle ground stores one prefix row per image row: the query still loops over rows, but each row costs two lookups instead of one addition per pixel. Implement it, verify it against a direct sum, and work out which rectangle shapes favour it.",
        tasks: [
          "Build `prefix` where `prefix[y][i]` is the sum of the first i pixels of row y.",
          "Answer a rectangle sum with one subtraction per row: `prefix[y][x1] - prefix[y][x0]`.",
          "Print how many rows the query touched. Compare that with the number of pixels the double loop would touch for the same ROI.",
        ],
        starter: String.raw`"""Exercise starter: add a row-prefix approach that beats the double loop.

Run: python exercise_starter.py
"""

from __future__ import annotations

SIZE = 512
ROI = (200, 150, 340, 300)


def build_phantom(size: int) -> list[list[int]]:
    grid: list[list[int]] = []
    for y in range(size):
        row: list[int] = []
        for x in range(size):
            value = 400 + (x * 7 + y * 13) % 120
            if (x - 300) ** 2 + (y - 220) ** 2 < 60**2:
                value = 3000
            elif 200 <= x < 260 and 300 <= y < 340:
                value = 120
            row.append(value)
        grid.append(row)
    return grid


def build_row_prefix(grid: list[list[int]]) -> list[list[int]]:
    """For every row, a list where index i holds the sum of the first i cells."""
    # TODO: build one prefix row per image row, starting with a leading 0
    return []


def roi_sum_rows(prefix: list[list[int]], roi: tuple[int, int, int, int]) -> int:
    """Add one subtraction per row instead of one add per pixel."""
    # TODO: document what prefix[y][x1] - prefix[y][x0] means
    return 0


grid = build_phantom(SIZE)
prefix = build_row_prefix(grid)
x0, y0, x1, y1 = ROI

print("row-prefix sum:", roi_sum_rows(prefix, ROI))
print("row-prefix matches a direct sum:", roi_sum_rows(prefix, ROI) == sum(sum(r[x0:x1]) for r in grid[y0:y1]))
`,
        solution: String.raw`"""Exercise solution: one prefix row per image row.

The query still loops over rows, but each row costs two lookups instead of
one addition per pixel. For a tall, narrow ROI that is a large win, and it
needs only a fraction of the memory of the full integral image.

Run: python exercise_solution.py
"""

from __future__ import annotations

SIZE = 512
ROI = (200, 150, 340, 300)


def build_phantom(size: int) -> list[list[int]]:
    grid: list[list[int]] = []
    for y in range(size):
        row: list[int] = []
        for x in range(size):
            value = 400 + (x * 7 + y * 13) % 120
            if (x - 300) ** 2 + (y - 220) ** 2 < 60**2:
                value = 3000
            elif 200 <= x < 260 and 300 <= y < 340:
                value = 120
            row.append(value)
        grid.append(row)
    return grid


def build_row_prefix(grid: list[list[int]]) -> list[list[int]]:
    """For every row, a list where index i holds the sum of the first i cells."""
    prefix: list[list[int]] = []
    for row in grid:
        acc = 0
        prow = [0]
        for value in row:
            acc += value
            prow.append(acc)
        prefix.append(prow)
    return prefix


def roi_sum_rows(prefix: list[list[int]], roi: tuple[int, int, int, int]) -> int:
    """Add one subtraction per row instead of one add per pixel."""
    x0, y0, x1, y1 = roi
    total = 0
    for y in range(y0, y1):
        total += prefix[y][x1] - prefix[y][x0]
    return total


grid = build_phantom(SIZE)
prefix = build_row_prefix(grid)
x0, y0, x1, y1 = ROI

direct = sum(sum(r[x0:x1]) for r in grid[y0:y1])
print("direct sum     :", direct)
print("row-prefix sum :", roi_sum_rows(prefix, ROI))
print("row-prefix matches a direct sum:", roi_sum_rows(prefix, ROI) == direct)
print("rows touched by the query:", y1 - y0)
`,
        expected:
          "direct sum     : 35064058\nrow-prefix sum : 35064058\nrow-prefix matches a direct sum: True\nrows touched by the query: 150",
      },
      takeaways: [
        "A benchmark must check correctness first, then report repeated timings with a fixed input.",
        "Warm up, repeat, take the minimum, and change one variable at a time.",
        "`perf_counter` is monotonic; `time.time()` can move backwards.",
        "The integral image trades one linear build and one extra table for O(1) rectangle queries.",
        "Choose an algorithm on growth at production scale; choose between two acceptable ones on measurements at that scale.",
      ],
    },
  ],
  lab: {
    title: "Audit a real worklist helper",
    brief:
      "`protocols_for_study_slow` returns the right answer and hides a quadratic cost: for every series it scans the growing result list. Build the worklist, count what the function does, and replace the scan with a membership structure while preserving first-seen order. Then measure both versions at 200 and 2,000 studies.",
    steps: [
      {
        title: "Count before you change",
        text: "For 200 studies with 6 series each, how many times is `series.protocol not in protocols` evaluated? How many list elements does the slowest of those checks walk? Write both numbers down before running anything.",
      },
      {
        title: "Replace the scan",
        text: "Keep an ordered list for the report and a set for membership. Confirm both versions return the same protocols in the same order.",
      },
      {
        title: "Prove the improvement",
        text: "Time both versions with the harness from lesson 3 at 200 and 2,000 studies. The ratio should grow with the study count  -  that is the quadratic term showing itself.",
      },
      {
        title: "State the trade",
        text: "Write one sentence for your notes: what memory did you add, and what time did you remove? You will be asked this in interviews.",
      },
    ],
    code: {
      filename: "lab_audit.py",
      caption:
        "Two implementations with the same output. Only one of them will survive a 2,000-study Monday.",
      source: String.raw`"""Module 1 lab: audit a real worklist helper and make it cheaper.

The function below was written under pressure at 03:00. It is correct.
Audit it, count its steps as a function of ` + "`studies` and `series_per_study`" + String.raw`,
then rewrite it so the repeated work disappears.

Run: python lab_audit.py
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass
class Series:
    series_uid: str
    protocol: str
    slices: int


@dataclass
class Study:
    study_uid: str
    accession: str
    series: list[Series]


def protocols_for_study_slow(studies: list[Study]) -> list[str]:
    """Collect every protocol name used across a list of studies.

    Cost: for each study, walk every series, then walk the growing result
    list to avoid duplicates. That last walk is the hidden quadratic.
    """
    protocols: list[str] = []
    for study in studies:
        for series in study.series:
            if series.protocol not in protocols:
                protocols.append(series.protocol)
    return protocols


def protocols_for_study_fast(studies: list[Study]) -> list[str]:
    """Same answer, one pass, with a set for membership and a list for order."""
    seen: set[str] = set()
    ordered: list[str] = []
    for study in studies:
        for series in study.series:
            if series.protocol not in seen:
                seen.add(series.protocol)
                ordered.append(series.protocol)
    return ordered


def build_worklist(study_count: int = 200, series_per_study: int = 6) -> list[Study]:
    protocols = ["AX T2", "AX T1", "SAG T2", "DWI", "POST CONTRAST", "MRA"]
    studies: list[Study] = []
    for s in range(study_count):
        series = [
            Series(
                series_uid=f"1.2.{s}.{i}",
                protocol=protocols[i % len(protocols)],
                slices=20 + i,
            )
            for i in range(series_per_study)
        ]
        studies.append(Study(study_uid=f"1.3.{s}", accession=f"ACC{s:04d}", series=series))
    return studies


if __name__ == "__main__":
    worklist = build_worklist()
    slow = protocols_for_study_slow(worklist)
    fast = protocols_for_study_fast(worklist)

    print("studies:", len(worklist))
    print("protocols found:", len(slow))
    print("both versions agree:", slow == fast)
    print("slow version re-scans the result list on every series.")
`,
    },
  },
};
