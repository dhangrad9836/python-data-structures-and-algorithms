export default {
  id: "m09",
  number: 9,
  title: "Dynamic Programming",
  tagline:
    "Stop recomputing what you already know: turn a recurrence into a table and watch an exponential planner become a linear one.",
  hours: 9,
  theme:
    "Every reconstruction decision echoes the slices before it. Dynamic programming is how you price that echo once instead of once per path.",
  prereqs:
    "Module 5 (recursion and the call stack) and Module 1 (growth rates). If you can read a recursive function and estimate its cost, you are ready.",
  objectives: [
    "Recognise overlapping subproblems and optimal substructure in a cost you can actually measure.",
    "Convert a naive recurrence into a memoised function and show the call count collapse.",
    "Build and read a 0/1 knapsack table, then shrink it to a single row of memory.",
    "Compute edit distance between two report drafts and trace the operations back out of the table.",
  ],
  lessons: [
    {
      id: "m09-l1",
      title: "Memoisation: Remembering Reconstruction Costs",
      minutes: 35,
      summary:
        "A correct recursive planner that takes forever, a dictionary that fixes it, and the call counts that prove it.",
      body: [
        {
          t: "p",
          text: "At 02:15 the add-on list has eighteen slices on it and the charge tech asks a simple question: how long will this take? The planning tool answers in forty seconds. Nobody wrote a slow loop — the function is ten lines long. It is slow for a reason that has nothing to do with loops and everything to do with **repetition**.",
        },
        {
          t: "p",
          text: "Here is the cost model the tool uses. A reconstruction job covers at most three slices. Every job pays a fixed setup of 40 ms plus 25 ms per slice. To find the cheapest way to cover `n` slices, the planner tries every possible size for the **first** job and recursively prices the rest: `cost(n) = min over k in 1..3 of setup + k * per_slice + cost(n - k)`. The recurrence is correct. The implementation is not.",
        },
        {
          t: "note",
          kind: "mri",
          title: "Why a job is not free to start",
          text: "Setup is the localiser, the shim, the sequence start and the reconstruction context. Batching slices into one job saves setup, which is exactly why the planner prefers three at a time — and why the same sub-answer for seventeen slices is requested from three different branches.",
        },
        {
          t: "p",
          text: "Count the calls. Pricing `n` slices asks for `n-1`, `n-2` and `n-3`. Each of those asks for three more. The number of calls grows like **1.84 to the power n** — the tribonacci constant — so eighteen slices is already about eighty thousand calls for an answer that needs fifty-two. At thirty slices the same code would need well over a hundred million. Nothing is wrong with the maths; the program is re-deriving the same answers over and over.",
        },
        { t: "h", text: "Write the answer down" },
        {
          t: "p",
          text: "Memoisation is the fix, and it is one idea: the first time you solve a subproblem, store the answer; every later visit is a dictionary lookup. The function keeps its shape. Only the entry and exit change.",
        },
        {
          t: "p",
          text: "The stored key must contain **everything the answer depends on**. Here the answer depends only on `n`, so `n` is the key. If the cost also depended on the coil count, the key would be the tuple `(n, coils)`. Keys must be hashable, which rules out lists and dictionaries — the same constraint you met with the patient index in Module 3.",
        },
        {
          t: "table",
          head: ["Slices", "Naive calls", "Memo calls", "Why"],
          rows: [
            ["5", "28", "13", "six distinct answers, each solved once"],
            ["12", "2,031", "34", "the repeat rate explodes"],
            ["18", "78,652", "52", "four digits of difference"],
          ],
        },
        {
          t: "p",
          text: "The memoised call count is linear — roughly three calls per state — because every subproblem is computed exactly once and every repeat is a hit. The **answer is identical**. Memoisation does not change what the recurrence computes, only how many times.",
        },
        { t: "h", text: "The library version" },
        {
          t: "p",
          text: "Python ships this idea as `functools.lru_cache`. Decorate the function, pass `maxsize=None` for an unbounded cache, and read `cache_info()` to see hits and misses. It is the right default in application code; writing the dictionary once by hand is the right way to learn what the decorator is doing, which is why the program below does both.",
        },
        {
          t: "note",
          kind: "tip",
          title: "Same answer, cheaper computation",
          text: "A memoised function returns exactly what the naive one returns. If the value changes, you have a bug in the cache key — usually a dependency you forgot to include.",
        },
        {
          t: "p",
          text: "Two limits to keep in mind. Memoisation only helps when subproblems **overlap**; a divide-and-conquer split that never repeats a subproblem gains nothing but dictionary overhead. And recursion still costs stack frames: a thousand-slice series will hit Python's recursion limit long before the cache fills. That is the door to the next lesson.",
        },
        {
          t: "p",
          text: "The interview sentence: **memoisation caches a recursive solution by its arguments, turning a tree of repeated subproblems into a graph where each state is solved once.**",
        },
      ],
      code: {
        filename: "memo_recon.py",
        caption:
          "Run it, then change `MAX_BATCH` to 2 and watch every call count change shape.",
        source: String.raw`"""Reconstruction batching: a naive cost model and the memoised one.

A job covers 1, 2 or 3 slices. Each job pays a fixed setup cost plus a
per-slice cost. The planner only needs the minimum total time for n slices,
but the inherited implementation recomputes the same smaller cases forever.
"""

from functools import lru_cache

SETUP_MS = 40.0       # room prep, localiser, sequence start
PER_SLICE_MS = 25.0   # acquisition and reconstruction per slice
MAX_BATCH = 3         # one job can cover at most three slices

calls_naive = 0
calls_memo = 0
memo: dict[int, float] = {}


def min_time_naive(n: int) -> float:
    """Minimum time for n slices, computed without remembering anything."""
    global calls_naive
    calls_naive += 1
    if n == 0:
        return 0.0
    best = float("inf")
    for k in range(1, min(MAX_BATCH, n) + 1):
        candidate = SETUP_MS + k * PER_SLICE_MS + min_time_naive(n - k)
        best = min(best, candidate)
    return best


def min_time_memo(n: int) -> float:
    """Same recurrence; every answer is stored the first time it is computed."""
    global calls_memo
    calls_memo += 1
    if n == 0:
        return 0.0
    if n in memo:
        return memo[n]              # a hit is one dictionary lookup
    best = float("inf")
    for k in range(1, min(MAX_BATCH, n) + 1):
        candidate = SETUP_MS + k * PER_SLICE_MS + min_time_memo(n - k)
        best = min(best, candidate)
    memo[n] = best                  # compute once, read many times
    return best


@lru_cache(maxsize=None)
def min_time_cached(n: int) -> float:
    """The standard-library version: same idea, one decorator."""
    if n == 0:
        return 0.0
    return min(
        SETUP_MS + k * PER_SLICE_MS + min_time_cached(n - k)
        for k in range(1, min(MAX_BATCH, n) + 1)
    )


if __name__ == "__main__":
    print(f"{'slices':>6} {'naive calls':>12} {'memo calls':>11} {'cost (s)':>9}")
    for n in (5, 8, 10, 12, 15, 18):
        calls_naive = 0
        calls_memo = 0
        memo.clear()
        cost = min_time_naive(n)
        min_time_memo(n)
        print(f"{n:>6} {calls_naive:>12,} {calls_memo:>11,} {cost / 1000:>9.2f}")

    print()
    print("lru_cache, 18 slices:", round(min_time_cached(18) / 1000, 2), "s")
    print("cache info:", min_time_cached.cache_info())
`,
      },
      quiz: [
        {
          q: "Why does memoisation reduce the naive planner from exponential time to linear time?",
          options: [
            "It sorts the subproblems so each one is easier to find",
            "The same subproblems were being recomputed, and the cache computes each once",
            "It uses less memory, which makes the processor faster",
            "It replaces recursion with a loop, and loops are always faster",
          ],
          answer: 1,
          why: "The recurrence has only n distinct subproblems but the recursion tree visits them exponentially many times. The cache turns repeats into lookups. The algorithm is still recursive and the answer is unchanged.",
        },
        {
          q: "The cost also starts depending on the number of receive coils. What should the cache key become?",
          options: [
            "Still n, because coils are constant during a study",
            "The tuple (n, coils), because the answer depends on both",
            "A string of the function name only",
            "The list [n, coils], because lists keep insertion order",
          ],
          answer: 1,
          why: "A cache key must include every input the result depends on and must be hashable. A tuple of two integers is hashable; a list is not, which is the classic TypeError new students meet here.",
        },
        {
          q: "You decorate the planner with lru_cache(maxsize=8). What happens?",
          options: [
            "Answers become wrong once the cache is full",
            "It raises RecursionError immediately",
            "It still returns correct answers, but evicts entries and recomputes more",
            "It converts the recursion into tabulation automatically",
          ],
          answer: 2,
          why: "A bounded LRU cache only changes which answers are remembered. Correctness is untouched; hit rate and speed degrade when the working set is larger than the cache. Module 10 builds exactly this cache by hand.",
        },
      ],
      exercise: {
        title: "Memoise the phantom path count",
        prompt:
          "A quality phantom is a grid of slices. A path starts at the top-left cell and moves only right or down to the bottom-right cell. The naive recursive counter is correct and hopeless at 10×10. Add a memo, then print both call counts so the difference is visible.",
        tasks: [
          "Type the naive counter and confirm the path counts for 3×3, 5×5, 8×8 and 10×10.",
          "Add `paths_memo` using a dictionary keyed by `(rows, cols)`, and assert it returns the same count.",
          "Count every call to the memoised version and print the table.",
        ],
        starter: String.raw`"""Starter: count monotone paths across a phantom grid."""

calls_naive = 0


def paths_naive(rows: int, cols: int) -> int:
    """Paths from top-left to bottom-right, moving only down or right."""
    global calls_naive
    calls_naive += 1
    if rows == 1 or cols == 1:
        return 1
    return paths_naive(rows - 1, cols) + paths_naive(rows, cols - 1)


# Add paths_memo(rows, cols, memo) below. It must return the same number
# and count its own calls in calls_memo.


if __name__ == "__main__":
    for size in (3, 5, 8, 10):
        calls_naive = 0
        answer = paths_naive(size, size)
        print(f"{size}x{size}: {answer} paths, {calls_naive} naive calls")
`,
        solution: String.raw`"""Count monotone paths across a phantom grid: naive recursion vs memo."""

calls_naive = 0
calls_memo = 0


def paths_naive(rows: int, cols: int) -> int:
    """Paths from top-left to bottom-right, moving only down or right."""
    global calls_naive
    calls_naive += 1
    if rows == 1 or cols == 1:
        return 1
    return paths_naive(rows - 1, cols) + paths_naive(rows, cols - 1)


def paths_memo(rows: int, cols: int, memo: dict[tuple[int, int], int] | None = None) -> int:
    """Same count, but each (rows, cols) answer is computed once."""
    global calls_memo
    calls_memo += 1
    if memo is None:
        memo = {}
    if rows == 1 or cols == 1:
        return 1
    key = (rows, cols)
    if key in memo:
        return memo[key]
    memo[key] = paths_memo(rows - 1, cols, memo) + paths_memo(rows, cols - 1, memo)
    return memo[key]


if __name__ == "__main__":
    print(f"{'grid':>6} {'paths':>8} {'naive':>8} {'memo':>7}")
    for size in (3, 5, 8, 10):
        calls_naive = 0
        calls_memo = 0
        answer = paths_naive(size, size)
        assert paths_memo(size, size) == answer
        print(f"{size:>3}x{size:<2} {answer:>8,} {calls_naive:>8,} {calls_memo:>7,}")
`,
        expected: "  grid    paths    naive    memo\n  3x3         6       11       9\n  5x5        70      139      33\n  8x8     3,432    6,863      99\n 10x10   48,620   97,239     163",
      },
      takeaways: [
        "Memoisation stores the result of each distinct subproblem, so overlapping work is paid for once.",
        "The cache key must capture every input the answer depends on, and it must be hashable.",
        "The answer does not change; only the number of computations does.",
        "No overlap means no benefit, and deep recursion still costs stack frames — that is what tabulation avoids.",
      ],
    },
    {
      id: "m09-l2",
      title: "Tabulation: Knapsack and Scanner Slots",
      minutes: 40,
      summary:
        "Fill a fixed scanner block with the highest-priority add-on studies by building a table you can read, trace and shrink.",
      body: [
        {
          t: "p",
          text: "16:40. The inpatient list is clear and the scanner is free until 18:10 — ninety minutes. Six add-on requests are waiting, each with an estimated room time and a priority score agreed with the radiologist. You cannot take them all. Which set goes in the block?",
        },
        {
          t: "p",
          text: "This is the **0/1 knapsack problem**. Capacity is minutes, value is priority, and each study is taken once or not at all. The obvious heuristic — highest score per minute first — is wrong, and it is worth seeing why. On these six requests and a 90-minute block it takes three short studies, leaves fifteen minutes that nothing else fits, and scores 118 when 140 was available.",
        },
        {
          t: "p",
          text: "Tabulation solves it by filling a table instead of recursing. Let `dp[i][w]` be the best score achievable using the first `i` studies within `w` minutes. For each study you have exactly two choices:",
        },
        {
          t: "ol",
          items: [
            "**Leave it out.** The best score is whatever the first `i-1` studies achieved in `w` minutes: `dp[i-1][w]`.",
            "**Take it.** You gain its score and must fit the rest into `w - minutes`: `score + dp[i-1][w - minutes]`, but only if it fits.",
          ],
        },
        {
          t: "p",
          text: "Take the larger of the two and you have filled one cell. The first row and column are zero — no studies, or no time, means no score. The answer is the bottom-right cell, and the whole table is only `n × (W+1)` cells.",
        },
        { t: "h", text: "Reading the answer back out" },
        {
          t: "p",
          text: "The number is not enough; the charge tech needs the list. Walk backwards from the bottom-right. If `dp[i][w]` differs from `dp[i-1][w]`, the study was taken: record it, subtract its minutes, and continue one row up. If the two values are equal, the study was left out. This **traceback** is why the full table earns its memory.",
        },
        {
          t: "note",
          kind: "mri",
          title: "The score is a policy, not a constant",
          text: "In a real department the priority score comes from the referring clinician, the protocol complexity and the waiting list. The algorithm does not care where the number came from — which is exactly why you should be able to explain where it came from when a scheduler asks.",
        },
        {
          t: "p",
          text: "The table costs `O(n · W)` time and `O(n · W)` space. You can drop to one row of `W+1` cells by updating weights **from high to low**, so each study is used at most once. The catch: once you throw away the rows, you cannot trace back. Keep the full table when you need the items; keep one row when you only need the total.",
        },
        {
          t: "p",
          text: "Fill order is part of the algorithm, not a style choice. In the full table every cell reads from the row above, so the inner loop can run in either direction. In the one-row version the cell reads from the **same row**, and the direction is the entire difference between 0/1 knapsack and the unbounded version where a study could be booked repeatedly. Get the direction wrong and the code still runs; it just answers a different question.",
        },
        {
          t: "note",
          kind: "warn",
          title: "Pseudo-polynomial is a trap",
          text: "`O(n · W)` looks polynomial, but `W` is a number, not the size of the input. Ninety minutes is trivial; ninety million milliseconds is not. If capacity arrives as a large number, this algorithm behaves exponentially in the input's bit length.",
        },
        {
          t: "table",
          head: ["Question", "Table version", "One-row version"],
          rows: [
            ["Best total score", "`O(n·W)` time, `O(n·W)` space", "`O(n·W)` time, `O(W)` space"],
            ["Which studies were chosen", "traceback through rows", "needs a choice array or bitmask"],
            ["Capacity in the thousands", "fine", "fine"],
            ["Capacity in the millions", "too slow", "too slow"],
          ],
        },
        {
          t: "p",
          text: "The interview sentence: **0/1 knapsack is a two-choice recurrence over items and capacity; the table is the memo, and the traceback reconstructs the decision.**",
        },
      ],
      code: {
        filename: "slot_knapsack.py",
        caption:
          "The small table is printed so you can follow one cell at a time; the real block is solved underneath it.",
        source: String.raw`"""Fill a fixed scanner block with the highest-priority add-on studies."""

from dataclasses import dataclass


@dataclass(frozen=True)
class AddOn:
    name: str
    minutes: int
    score: int


ADD_ONS = [
    AddOn("MR brain w/ + w/o", 40, 55),
    AddOn("MR lumbar spine", 30, 48),
    AddOn("MR knee w/o", 25, 40),
    AddOn("MR shoulder arthrogram", 40, 62),
    AddOn("MR liver with contrast", 45, 70),
    AddOn("MR wrist w/o", 20, 30),
]
BLOCK_MINUTES = 90

TEACHING = [AddOn("A", 2, 3), AddOn("B", 3, 4), AddOn("C", 4, 5)]


def build_table(items: list[AddOn], capacity: int) -> list[list[int]]:
    """dp[i][w] = best score using the first i items within w minutes."""
    dp = [[0] * (capacity + 1) for _ in range(len(items) + 1)]
    for i in range(1, len(items) + 1):
        item = items[i - 1]
        for w in range(capacity + 1):
            dp[i][w] = dp[i - 1][w]                      # leave it out
            if item.minutes <= w:                        # or take it
                take = item.score + dp[i - 1][w - item.minutes]
                dp[i][w] = max(dp[i][w], take)
    return dp


def trace_choice(items: list[AddOn], dp: list[list[int]], capacity: int) -> list[AddOn]:
    """Walk back up the table: a changed value means the item was taken."""
    chosen: list[AddOn] = []
    w = capacity
    for i in range(len(items), 0, -1):
        if dp[i][w] != dp[i - 1][w]:
            chosen.append(items[i - 1])
            w -= items[i - 1].minutes
    return list(reversed(chosen))


def knapsack(items: list[AddOn], capacity: int) -> tuple[int, list[AddOn]]:
    dp = build_table(items, capacity)
    return dp[-1][capacity], trace_choice(items, dp, capacity)


def knapsack_one_row(items: list[AddOn], capacity: int) -> int:
    """Same value with O(W) memory: weights descend so each item is used once."""
    best = [0] * (capacity + 1)
    for item in items:
        for w in range(capacity, item.minutes - 1, -1):
            best[w] = max(best[w], item.score + best[w - item.minutes])
    return best[capacity]


def print_table(items: list[AddOn], dp: list[list[int]], capacity: int) -> None:
    print("     " + "".join(f"{w:>4}" for w in range(capacity + 1)))
    print(f"  -  " + "".join(f"{v:>4}" for v in dp[0]))
    for i, item in enumerate(items, start=1):
        label = f"{item.name[:2]}{item.minutes:>2}m"
        print(f" {label:<4}" + "".join(f"{v:>4}" for v in dp[i]))


if __name__ == "__main__":
    print("Teaching table, capacity 6 minutes")
    print_table(TEACHING, build_table(TEACHING, 6), 6)

    score, chosen = knapsack(ADD_ONS, BLOCK_MINUTES)
    print()
    print(f"Block: {BLOCK_MINUTES} minutes")
    for item in chosen:
        print(f"  {item.name:<26} {item.minutes:>3} min  score {item.score}")
    minutes = sum(i.minutes for i in chosen)
    print(f"  chosen {len(chosen)} studies, {minutes} min, score {score}")
    print("one-row total:", knapsack_one_row(ADD_ONS, BLOCK_MINUTES))
`,
      },
      quiz: [
        {
          q: "What does `dp[i][w]` mean in this lesson?",
          options: [
            "The score of study i if it starts at minute w",
            "The best score using the first i studies within w minutes",
            "The number of studies that fit in w minutes",
            "The smallest w that fits the first i studies",
          ],
          answer: 1,
          why: "The row is a prefix of the item list and the column is the remaining capacity, so the cell is the best score for exactly that subproblem. Every later cell is built from it, which is why the recurrence works.",
        },
        {
          q: "Why does the one-row version iterate weights from high to low?",
          options: [
            "So the array stays sorted for the traceback",
            "Because Python indexes from zero",
            "So each item is read from the previous item's row, never from its own update",
            "To make the loop cache-friendly",
          ],
          answer: 2,
          why: "Descending order means `best[w - minutes]` has not yet been touched by the current item, which preserves the 0/1 rule. Ascending order would let one item be taken repeatedly — that is the unbounded knapsack, a different problem.",
        },
        {
          q: "Why is `O(n · W)` called pseudo-polynomial?",
          options: [
            "Because W is a numeric value that can be huge even when the input is small",
            "Because the constant factors are large",
            "Because it only works for integer weights",
            "Because it is polynomial only when n is small",
          ],
          answer: 0,
          why: "Running time scales with the magnitude of W, not the number of bits used to write it. Doubling the number stored in W doubles the work, so a compact input can still demand enormous time.",
        },
      ],
      exercise: {
        title: "Force one study into the block",
        prompt:
          "The radiologist insists the liver study runs in this block. Add a `must_include` argument to the solver: reserve that study's minutes and score, solve the rest of the block with the remaining studies, and print the final set and totals.",
        tasks: [
          "Subtract the required study from the item list and from the capacity.",
          "Solve the remainder with the existing knapsack function.",
          "Print the required study first, then the rest, with total minutes and score.",
        ],
        starter: String.raw`"""Starter: reserve a required study, then fill the rest of the block."""

from dataclasses import dataclass


@dataclass(frozen=True)
class AddOn:
    name: str
    minutes: int
    score: int


ADD_ONS = [
    AddOn("MR brain w/ + w/o", 40, 55),
    AddOn("MR lumbar spine", 30, 48),
    AddOn("MR knee w/o", 25, 40),
    AddOn("MR shoulder arthrogram", 40, 62),
    AddOn("MR liver with contrast", 45, 70),
    AddOn("MR wrist w/o", 20, 30),
]
BLOCK_MINUTES = 90


def knapsack(items, capacity):
    """Copy the table version from the lesson, or import your own file."""
    return 0, []


if __name__ == "__main__":
    required = next(i for i in ADD_ONS if i.name.startswith("MR liver"))
    others = [i for i in ADD_ONS if i is not required]
    score, chosen = knapsack(others, BLOCK_MINUTES - required.minutes)
    print("required:", required.name)
    print("best rest:", [i.name for i in chosen], score)
`,
        solution: String.raw`"""Reserve a required study, fill the rest, and report the totals."""

from dataclasses import dataclass


@dataclass(frozen=True)
class AddOn:
    name: str
    minutes: int
    score: int


ADD_ONS = [
    AddOn("MR brain w/ + w/o", 40, 55),
    AddOn("MR lumbar spine", 30, 48),
    AddOn("MR knee w/o", 25, 40),
    AddOn("MR shoulder arthrogram", 40, 62),
    AddOn("MR liver with contrast", 45, 70),
    AddOn("MR wrist w/o", 20, 30),
]
BLOCK_MINUTES = 90


def knapsack(items: list[AddOn], capacity: int) -> tuple[int, list[AddOn]]:
    dp = [[0] * (capacity + 1) for _ in range(len(items) + 1)]
    for i in range(1, len(items) + 1):
        item = items[i - 1]
        for w in range(capacity + 1):
            dp[i][w] = dp[i - 1][w]
            if item.minutes <= w:
                dp[i][w] = max(dp[i][w], item.score + dp[i - 1][w - item.minutes])
    chosen: list[AddOn] = []
    w = capacity
    for i in range(len(items), 0, -1):
        if dp[i][w] != dp[i - 1][w]:
            chosen.append(items[i - 1])
            w -= items[i - 1].minutes
    return dp[-1][capacity], list(reversed(chosen))


if __name__ == "__main__":
    required = next(i for i in ADD_ONS if i.name.startswith("MR liver"))
    others = [i for i in ADD_ONS if i is not required]
    rest_score, rest = knapsack(others, BLOCK_MINUTES - required.minutes)

    final = [required] + rest
    minutes = sum(i.minutes for i in final)
    score = required.score + rest_score
    for item in final:
        print(f"  {item.name:<26} {item.minutes:>3} min  score {item.score}")
    print(f"  total {len(final)} studies, {minutes} min, score {score}")
`,
        expected: "  MR liver with contrast      45 min  score 70\n  MR knee w/o                 25 min  score 40\n  MR wrist w/o                20 min  score 30\n  total 3 studies, 90 min, score 140",
      },
      takeaways: [
        "0/1 knapsack is a choice between leaving an item out and taking it, recorded per prefix and per capacity.",
        "The bottom-right cell is the value; the traceback through changed cells is the item list.",
        "One row of memory preserves the value but not the choices.",
        "Pseudo-polynomial means the runtime scales with capacity's magnitude, not with the input length.",
      ],
    },
    {
      id: "m09-l3",
      title: "DP on Sequences and Grids",
      minutes: 40,
      summary:
        "Edit distance between two report drafts, the traceback that explains it, and the same recurrence on a cost map.",
      body: [
        {
          t: "p",
          text: "A resident dictates a report and the attending edits it before signing. Three words changed. The quality lead wants to know exactly what changed, word by word, across a thousand reports — and a character-level diff of prose is noise. **Word-level edit distance** gives a number and, more usefully, a path.",
        },
        {
          t: "p",
          text: "Define `D[i][j]` as the minimum number of edits that turn the first `i` words of the draft into the first `j` words of the final version. An edit is an insertion, a deletion or a substitution, each costing one. The last words give the recurrence:",
        },
        {
          t: "ul",
          items: [
            "If the last words **match**, they cost nothing and `D[i][j] = D[i-1][j-1]`.",
            "Otherwise the cheapest of three moves wins: delete `D[i-1][j]`, insert `D[i][j-1]`, or substitute `D[i-1][j-1]`, plus one.",
          ],
        },
        {
          t: "p",
          text: "The first row is `0, 1, 2, …, n`: turning nothing into `n` words takes `n` insertions. The first column is the same in deletions. Fill left to right, top to bottom, and the bottom-right cell is the distance.",
        },
        {
          t: "note",
          kind: "mri",
          title: "Reports are data",
          text: "Structured reporting exists so findings become fields instead of paragraphs. Until every department uses it, diffs like this are how you audit template changes, catch a dropped finding, and compare a resident's wording against the signed version.",
        },
        { t: "h", text: "The path is the product" },
        {
          t: "p",
          text: "The number alone tells you a report changed by three edits. The **script** tells you which three. Walk back from the bottom-right: a diagonal step from a matching pair is a keep, a diagonal step otherwise is a substitution, an up step is a deletion, a left step is an insertion. Reverse the list and you have a diff.",
        },
        {
          t: "p",
          text: "That traceback rule is the same one you used for the knapsack: the table is a map of decisions, and reading a solution is following the arrows backwards. Every DP problem with a reconstruction has this shape.",
        },
        {
          t: "table",
          head: ["Variant", "Change to the recurrence", "What it buys"],
          rows: [
            ["Levenshtein (here)", "all edits cost 1", "simple, symmetric enough for diffs"],
            ["Weighted edits", "different cost per operation", "treat a substitution as rarer than an insertion"],
            ["Longest common subsequence", "score matches, ignore edits", "similarity, not distance"],
            ["Needleman–Wunsch", "match/mismatch/gap scores", "the same table used for sequence alignment"],
          ],
        },
        { t: "h", text: "The same table on an image" },
        {
          t: "p",
          text: "Replace words with pixels. A cost map assigns a price to every cell of a slice, and you want the cheapest path from the top row to the bottom row moving down, left or right. The recurrence becomes `cost[r][c] = price[r][c] + min(cost[r-1][c-1], cost[r-1][c], cost[r-1][c+1])` — still a table, still a traceback. Change the neighbour set and you are finding seams, stitching panoramas or tracking a contour.",
        },
        {
          t: "p",
          text: "Cost: `O(m · n)` time and space for two sequences of length `m` and `n`. If you only need the distance, two rows are enough; the moment you want the script, you need the table. The interview sentence: **edit distance fills a grid where each cell is the cheapest of three neighbouring decisions, and the traceback turns the number into an explanation.**",
        },
        {
          t: "p",
          text: "Two honest limits. The distance counts edits, not meaning: replacing `lobe` with `white` costs the same as replacing `the` with `a`, and a reordered sentence that says the same thing can score badly. And a word-level diff depends on tokenisation — hyphenated findings, measurements and punctuation all become tokens unless you normalise them first. In a real QA tool you would strip punctuation, lowercase everything and keep a small synonym list before you ever build the table.",
        },
      ],
      code: {
        filename: "report_diff.py",
        caption:
          "The whole table is small enough to print; watch how the bottom-right number decomposes into three edits.",
        source: String.raw`"""Word-level edit distance between two drafts of the same report."""

DRAFT = "Axial T2 images demonstrate a focal hyperintense lesion in the right frontal lobe"
FINAL = "Axial T2 images show a focal hyperintense lesion in the right frontal white matter"


def edit_table(a: list[str], b: list[str]) -> list[list[int]]:
    """dp[i][j] = edits to turn a[:i] into b[:j]."""
    rows, cols = len(a) + 1, len(b) + 1
    dp = [[0] * cols for _ in range(rows)]
    for i in range(rows):
        dp[i][0] = i                     # delete every draft word
    for j in range(cols):
        dp[0][j] = j                     # insert every final word
    for i in range(1, rows):
        for j in range(1, cols):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(
                    dp[i - 1][j],            # delete a draft word
                    dp[i][j - 1],            # insert a final word
                    dp[i - 1][j - 1],        # substitute one word
                )
    return dp


def edit_script(a: list[str], b: list[str], dp: list[list[int]]) -> list[tuple[str, str, str]]:
    """Walk the table backwards; each step is one decision."""
    ops: list[tuple[str, str, str]] = []
    i, j = len(a), len(b)
    while i > 0 or j > 0:
        if i > 0 and j > 0 and a[i - 1] == b[j - 1]:
            ops.append(("keep", a[i - 1], b[j - 1]))
            i, j = i - 1, j - 1
        elif i > 0 and j > 0 and dp[i][j] == dp[i - 1][j - 1] + 1:
            ops.append(("sub", a[i - 1], b[j - 1]))
            i, j = i - 1, j - 1
        elif i > 0 and dp[i][j] == dp[i - 1][j] + 1:
            ops.append(("delete", a[i - 1], ""))
            i -= 1
        else:
            ops.append(("insert", "", b[j - 1]))
            j -= 1
    return list(reversed(ops))


if __name__ == "__main__":
    a, b = DRAFT.split(), FINAL.split()
    dp = edit_table(a, b)
    ops = edit_script(a, b, dp)

    print("DRAFT:", DRAFT)
    print("FINAL:", FINAL)
    print()
    print(f"distance: {dp[-1][-1]} edits across {max(len(a), len(b))} words")
    print()
    for kind, old, new in ops:
        if kind == "sub":
            print(f"  ~ {old} -> {new}")
        elif kind == "delete":
            print(f"  - {old}")
        elif kind == "insert":
            print(f"  + {new}")
    kept = sum(1 for kind, _, _ in ops if kind == "keep")
    print()
    print(f"{kept} kept, {len(ops) - kept} changed")
    print("similarity:", round(1 - dp[-1][-1] / max(len(a), len(b)), 2))
`,
      },
      quiz: [
        {
          q: "Which table cell does a substitution come from?",
          options: [
            "The cell directly above",
            "The cell directly to the left",
            "The diagonal cell, plus one",
            "The bottom-right cell of the previous row",
          ],
          answer: 2,
          why: "A substitution consumes one word from each sequence, so it moves diagonally. Deletion moves up (consume a draft word) and insertion moves left (consume a final word).",
        },
        {
          q: "Why is the first row `0, 1, 2, …, n`?",
          options: [
            "It stores the word lengths",
            "Turning an empty prefix into n words needs n insertions",
            "It is a sentinel row of zeros for the traceback",
            "It counts the matches found so far",
          ],
          answer: 1,
          why: "The row represents an empty draft prefix. The only way to reach a final prefix of length j is to insert all j words, so the cost is j. The first column is the mirror image for deletions.",
        },
        {
          q: "You only need the distance, not the script. What is the space cost?",
          options: [
            "Still O(m·n), because the table is the algorithm",
            "O(m+n), because you can keep two rows",
            "O(1), because the recurrence is local",
            "O(log n) with divide and conquer",
          ],
          answer: 1,
          why: "Each row depends only on the row above, so two rows of length n suffice for the value. Reconstructing the script is what forces you to keep the whole table (or use a more advanced divide-and-conquer method).",
        },
      ],
      exercise: {
        title: "Trace the cheapest path",
        prompt:
          "A cost map prices every cell of a small phantom. Find the cheapest path from the top-left to the bottom-right, moving only right or down, then print the path coordinates and the total cost. The table gives the cost; the traceback gives the route.",
        tasks: [
          "Fill `dp[r][c] = cost[r][c] + min(from above, from the left)`.",
          "Walk back from the bottom-right, preferring the cheaper predecessor, and collect coordinates.",
          "Reverse the route and print it with the total.",
        ],
        starter: String.raw`"""Starter: cheapest path through a cost map, right and down only."""

COST = [
    [1, 3, 1, 2],
    [1, 5, 1, 3],
    [4, 2, 1, 1],
    [2, 2, 3, 1],
]


def min_path(cost):
    rows, cols = len(cost), len(cost[0])
    dp = [[0] * cols for _ in range(rows)]
    # Fill the table here, then reconstruct the route.
    return dp, []


if __name__ == "__main__":
    dp, path = min_path(COST)
    print("cost:", dp[-1][-1] if dp else "not finished")
    print("path:", path)
`,
        solution: String.raw`"""Cheapest path through a cost map, right and down only."""

COST = [
    [1, 3, 1, 2],
    [1, 5, 1, 3],
    [4, 2, 1, 1],
    [2, 2, 3, 1],
]


def min_path(cost: list[list[int]]) -> tuple[list[list[int]], list[tuple[int, int]]]:
    rows, cols = len(cost), len(cost[0])
    dp = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            if r == 0 and c == 0:
                dp[r][c] = cost[r][c]
            elif r == 0:
                dp[r][c] = cost[r][c] + dp[r][c - 1]
            elif c == 0:
                dp[r][c] = cost[r][c] + dp[r - 1][c]
            else:
                dp[r][c] = cost[r][c] + min(dp[r - 1][c], dp[r][c - 1])

    path = [(rows - 1, cols - 1)]
    r, c = rows - 1, cols - 1
    while r > 0 or c > 0:
        if r == 0:
            c -= 1
        elif c == 0:
            r -= 1
        elif dp[r - 1][c] <= dp[r][c - 1]:
            r -= 1
        else:
            c -= 1
        path.append((r, c))
    return dp, list(reversed(path))


if __name__ == "__main__":
    dp, path = min_path(COST)
    print("cost:", dp[-1][-1])
    print("path:", " -> ".join(f"({r},{c})" for r, c in path))
`,
        expected: "cost: 9\npath: (0,0) -> (0,1) -> (0,2) -> (1,2) -> (2,2) -> (2,3) -> (3,3)",
      },
      takeaways: [
        "Edit distance is a grid of local decisions: match, substitute, delete or insert.",
        "The traceback turns a DP value into an explanation you can show a human.",
        "The same recurrence shape solves sequence alignment and cheapest-path problems on images.",
        "Two rows give you the value; the full table gives you the path.",
      ],
    },
  ],
  lab: {
    title: "Fill the block, end to end",
    brief:
      "Take the six add-on studies and a ninety-minute block, price every option with the table, print the chosen set, and compare it against the greedy baseline that the scheduler used to use.",
    steps: [
      {
        title: "Run the baseline",
        text: "Type the starter and run it. It sorts by score per minute and fills the block. Note the score it reports.",
      },
      {
        title: "Add the table",
        text: "Implement build_table and trace_choice from lesson 2, then print the chosen studies and the totals next to the baseline.",
      },
      {
        title: "Add the constraint",
        text: "Force the liver study into the block, re-solve the remainder, and confirm the totals still fit inside ninety minutes.",
      },
      {
        title: "Explain the gap",
        text: "Write three sentences in your notes explaining why the greedy baseline was lower, naming the study it should have dropped.",
      },
    ],
    code: {
      filename: "lab_block.py",
      caption: "A runnable baseline to improve on — not the answer.",
      source: String.raw`"""Lab: fill a 90-minute scanner block with the best add-on studies.

The greedy baseline is deliberately simplistic. Replace it with the
0/1 knapsack from lesson 2 and compare the totals.
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class AddOn:
    name: str
    minutes: int
    score: int


ADD_ONS = [
    AddOn("MR brain w/ + w/o", 40, 55),
    AddOn("MR lumbar spine", 30, 48),
    AddOn("MR knee w/o", 25, 40),
    AddOn("MR shoulder arthrogram", 40, 62),
    AddOn("MR liver with contrast", 45, 70),
    AddOn("MR wrist w/o", 20, 30),
]
BLOCK_MINUTES = 90


def greedy_by_density(items: list[AddOn], capacity: int) -> tuple[list[AddOn], int]:
    """Highest score per minute first: quick, and not always optimal."""
    chosen: list[AddOn] = []
    used = 0
    for item in sorted(items, key=lambda i: i.score / i.minutes, reverse=True):
        if used + item.minutes <= capacity:
            chosen.append(item)
            used += item.minutes
    return chosen, used


if __name__ == "__main__":
    chosen, used = greedy_by_density(ADD_ONS, BLOCK_MINUTES)
    print("greedy baseline")
    for item in chosen:
        print(f"  {item.name:<26} {item.minutes:>3} min  score {item.score}")
    print(f"  used {used}/{BLOCK_MINUTES} min, score {sum(i.score for i in chosen)}")
    print()
    print("replace this with the 0/1 knapsack, then compare")
`,
    },
  },
};
