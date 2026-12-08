export default {
  id: "m10",
  number: 10,
  title: "Greedy, Intervals & the Toolkit",
  tagline:
    "Some problems have a local rule that is provably optimal. The rest need a counterexample to prove they do not.",
  hours: 7,
  theme:
    "A scanner day is a pile of intervals, a running dose is a prefix sum, and protocol autocomplete is a trie. This is the grab bag you will actually reach for.",
  prereqs:
    "Module 6 (sorting) and Module 7 (heaps). The last lesson also leans on Module 3 (hashing) and Module 4 (linked lists).",
  objectives: [
    "Prove a greedy rule with an exchange argument, and disprove one with a counterexample.",
    "Schedule the maximum number of non-overlapping exams and assign rooms with a heap.",
    "Use two pointers, prefix sums, difference arrays and a monotonic deque on real array questions.",
    "Implement bit flags, a trie and an LRU cache from scratch, and know their costs.",
  ],
  lessons: [
    {
      id: "m10-l1",
      title: "Greedy: Scheduling the Scanner",
      minutes: 35,
      summary:
        "One scanner, seven requests, three hours. Sort by finish time and take what fits — then find the case where greed loses.",
      body: [
        {
          t: "p",
          text: "06:55. The add-on whiteboard has seven requests, the first patient is already changed, and scanner 2 is free until 10:00. Some exams overlap, some do not, and the charge tech wants the largest number of patients scanned before the inpatient list takes over. Every request is an interval with a start and an end. This is **interval scheduling**.",
        },
        {
          t: "p",
          text: "A greedy algorithm makes one locally sensible choice at a time and never reconsiders. The whole question is which local rule is safe. Three candidates look reasonable and only one is correct:",
        },
        {
          t: "ul",
          items: [
            "**Earliest start first.** A three-hour liver study that starts at 07:00 blocks four short exams that begin later. Fails.",
            "**Shortest first.** Two 20-minute wrists can block one 45-minute brain that the department values more. Fails.",
            "**Earliest finish first.** Take the request that ends soonest, then repeat on what remains. This one is optimal.",
          ],
        },
        {
          t: "p",
          text: "The algorithm is almost embarrassing: sort by end time, keep a `last_end` marker, and take a request when its start is at or after `last_end`. Sorting costs `O(n log n)`; the scan is `O(n)`. The result is the maximum **count** of non-overlapping exams, not the maximum minutes and not the maximum priority — those are different problems, and one of them is knapsack.",
        },
        {
          t: "note",
          kind: "mri",
          title: "Real schedulers have more constraints",
          text: "Coil availability, contrast timing, patient transport and protocol prep all break the clean interval model. That is why production schedulers are constraint solvers, not ten-line greedy functions. But the greedy rule is still the fallback inside them, because it is fast and it is provably correct on the subset it handles.",
        },
        { t: "h", text: "Why earliest finish is safe" },
        {
          t: "p",
          text: "The **exchange argument** is the proof technique you should be able to reproduce on a whiteboard. Take any optimal schedule and look at its first exam. The earliest-finishing request in the whole list ends no later than that exam. Swap it in: it still starts after time zero, and because it ends earlier, every later exam in the optimal schedule still fits. The swap never reduces the count. Repeat the argument for the remaining requests and the greedy schedule is as good as the optimal one.",
        },
        {
          t: "p",
          text: "That is the shape of every greedy proof: assume an optimal solution, find the first place it differs from greedy, exchange the pieces, show nothing gets worse. If you cannot complete the exchange, you probably have a counterexample instead.",
        },
        { t: "h", text: "Where greedy loses" },
        {
          t: "p",
          text: "Suppose six remaining slices can be reconstructed in jobs of four, three or one slice, and you want the fewest jobs. Greedy takes the biggest batch that fits: four, then one, then one — three jobs. The optimal answer is three and three — two jobs. The local best blocked a better global combination.",
        },
        {
          t: "p",
          text: "This is the same failure you met in the knapsack lesson: a greedy choice is irrevocable, and some problems need to look ahead. The signature is a **capacity** plus **items with different sizes**, or a choice that changes what remains possible later.",
        },
        {
          t: "table",
          head: ["Rule", "What it gets wrong", "Verdict"],
          rows: [
            ["Earliest start", "a long early exam blocks several short ones", "fails"],
            ["Shortest first", "value is ignored; two cheap exams beat one valuable one", "fails"],
            ["Earliest finish", "nothing, given the exchange argument", "optimal for count"],
            ["Highest priority first", "ignores duration entirely", "fails for count"],
          ],
        },
        {
          t: "p",
          text: "The interview sentence: **interval scheduling is greedy by earliest finish time, and the exchange argument is why the first choice can never hurt you.**",
        },
      ],
      code: {
        filename: "interval_schedule.py",
        caption:
          "The sorted list is printed first so you can see the rule doing the work; the batching counterexample is at the bottom.",
        source: String.raw`"""Book the maximum number of non-overlapping exams on one scanner."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Request:
    patient: str
    start: int          # minutes after 07:00
    end: int
    protocol: str


REQUESTS = [
    Request("MR-1042", 0, 45, "MR brain w/o"),
    Request("MR-1043", 30, 60, "MR lumbar spine"),
    Request("MR-1044", 50, 80, "MR knee w/o"),
    Request("MR-1045", 60, 150, "MR liver with contrast"),
    Request("MR-1046", 90, 120, "MR wrist w/o"),
    Request("MR-1047", 120, 150, "MR shoulder arthrogram"),
    Request("MR-1048", 150, 180, "MR brain w/ + w/o"),
]


def clock(minutes: int) -> str:
    """Minutes after 07:00 as a wall-clock time."""
    total = 7 * 60 + minutes
    return f"{total // 60:02d}:{total % 60:02d}"


def book_all(requests: list[Request]) -> list[Request]:
    """Earliest finish first: the provably optimal greedy rule."""
    chosen: list[Request] = []
    last_end = 0
    for req in sorted(requests, key=lambda r: r.end):
        if req.start >= last_end:        # compatible with the last booking
            chosen.append(req)
            last_end = req.end
    return chosen


def greedy_batches(slices: int, sizes: list[int]) -> list[int]:
    """Fewest jobs if you always take the biggest batch that fits."""
    jobs: list[int] = []
    remaining = slices
    for size in sorted(sizes, reverse=True):
        while remaining >= size:
            jobs.append(size)
            remaining -= size
    return jobs


if __name__ == "__main__":
    print("requests sorted by finish time")
    for req in sorted(REQUESTS, key=lambda r: r.end):
        print(f"  {req.patient}  {clock(req.start)}-{clock(req.end)}  {req.protocol}")

    booked = book_all(REQUESTS)
    print()
    print("booked on one scanner")
    for req in booked:
        print(f"  {clock(req.start)}-{clock(req.end)}  {req.patient}  {req.protocol}")
    used = sum(r.end - r.start for r in booked)
    print(f"  {len(booked)} exams, {used} of 180 minutes")

    print()
    print("greedy batching, 6 slices with jobs of 4, 3 or 1")
    print("  greedy:", greedy_batches(6, [4, 3, 1]), "= 3 jobs")
    print("  optimal: [3, 3] = 2 jobs")
`,
      },
      quiz: [
        {
          q: "Which key do you sort by for maximum-count interval scheduling?",
          options: ["Start time ascending", "Duration ascending", "End time ascending", "Priority descending"],
          answer: 2,
          why: "Finishing earliest leaves the most room for everything that follows. Sorting by start lets a long early exam block the rest; sorting by duration ignores how the intervals overlap.",
        },
        {
          q: "What does the exchange argument actually establish?",
          options: [
            "That greedy is faster than the optimal solution",
            "That swapping the optimal solution's first interval for the earliest-finishing one never makes it worse",
            "That no counterexample exists for any greedy rule",
            "That the input has no overlapping intervals",
          ],
          answer: 1,
          why: "You take an optimal schedule, replace its first element with the greedy choice, and show the rest still fits. Applying the same swap repeatedly turns any optimal schedule into the greedy one without losing intervals.",
        },
        {
          q: "Batching 6 slices with job sizes 4, 3 and 1: why does greedy take three jobs?",
          options: [
            "It sorts the sizes incorrectly",
            "Taking the 4-slice job leaves 2 slices that can only be covered one at a time",
            "It cannot represent a batch of 3",
            "The recurrence has overlapping subproblems",
          ],
          answer: 1,
          why: "Greedy is locally optimal and globally stuck: 4 + 1 + 1 uses three jobs, while 3 + 3 uses two. This is exactly why knapsack needed a table instead of a rule.",
        },
      ],
      exercise: {
        title: "Add a second scanner",
        prompt:
          "One scanner is not enough. Assign every request to a room so that no room runs two exams at once, using as few rooms as possible, then print each room's schedule. The minimum number of rooms equals the maximum number of exams happening simultaneously.",
        tasks: [
          "Sort by start time and keep a heap of (end_time, room) for rooms that are busy.",
          "Reuse a free room when its end time is at or before the new start, otherwise open a new one.",
          "Print each room's requests and the total rooms used.",
        ],
        starter: String.raw`"""Starter: assign requests to rooms with a heap of end times."""

import heapq
from dataclasses import dataclass


@dataclass(frozen=True)
class Request:
    patient: str
    start: int
    end: int
    protocol: str


REQUESTS = [
    Request("MR-1042", 0, 45, "MR brain w/o"),
    Request("MR-1043", 30, 60, "MR lumbar spine"),
    Request("MR-1044", 50, 80, "MR knee w/o"),
    Request("MR-1045", 60, 150, "MR liver with contrast"),
    Request("MR-1046", 90, 120, "MR wrist w/o"),
    Request("MR-1047", 120, 150, "MR shoulder arthrogram"),
    Request("MR-1048", 150, 180, "MR brain w/ + w/o"),
]


def assign_rooms(requests):
    """Return (assignments, room_count). assignments is a list of (request, room)."""
    busy = []          # heap of (end_time, room)
    assigned = []
    rooms = 0
    # Build the heap logic here.
    return assigned, rooms


if __name__ == "__main__":
    assigned, rooms = assign_rooms(REQUESTS)
    print("rooms needed:", rooms)
    for req, room in assigned:
        print(f"  room {room}: {req.patient} {req.start}-{req.end}")
`,
        solution: String.raw`"""Assign requests to rooms with a heap of end times."""

import heapq
from dataclasses import dataclass


@dataclass(frozen=True)
class Request:
    patient: str
    start: int
    end: int
    protocol: str


REQUESTS = [
    Request("MR-1042", 0, 45, "MR brain w/o"),
    Request("MR-1043", 30, 60, "MR lumbar spine"),
    Request("MR-1044", 50, 80, "MR knee w/o"),
    Request("MR-1045", 60, 150, "MR liver with contrast"),
    Request("MR-1046", 90, 120, "MR wrist w/o"),
    Request("MR-1047", 120, 150, "MR shoulder arthrogram"),
    Request("MR-1048", 150, 180, "MR brain w/ + w/o"),
]


def assign_rooms(requests: list[Request]) -> tuple[list[tuple[Request, int]], int]:
    """Reuse the room that frees up first; open a new one only if none is free."""
    busy: list[tuple[int, int]] = []      # (end_time, room)
    assigned: list[tuple[Request, int]] = []
    next_room = 0

    for req in sorted(requests, key=lambda r: r.start):
        if busy and busy[0][0] <= req.start:
            _, room = heapq.heappop(busy)   # this room is free again
        else:
            room = next_room
            next_room += 1
        heapq.heappush(busy, (req.end, room))
        assigned.append((req, room))

    return assigned, next_room


if __name__ == "__main__":
    assigned, rooms = assign_rooms(REQUESTS)
    print("rooms needed:", rooms)
    for room in range(rooms):
        exams = [req for req, r in assigned if r == room]
        minutes = sum(req.end - req.start for req in exams)
        print(f"  room {room}: {len(exams)} exams, {minutes} minutes")
        for req in exams:
            print(f"     {req.patient}  {req.start:>3}-{req.end:<3}  {req.protocol}")
`,
        expected: "rooms needed: 2\n  room 0: 5 exams, 165 minutes\n  room 1: 2 exams, 120 minutes",
      },
      takeaways: [
        "Sort by finish time and take compatible requests: that greedy rule is optimal for maximum count.",
        "The exchange argument is the proof: swap the greedy choice into an optimal solution and show nothing worsens.",
        "Greedy fails when a local choice removes options you needed later — batching and knapsack are the classic cases.",
        "Assigning intervals to rooms is a heap problem: reuse the room that frees up first.",
      ],
    },
    {
      id: "m10-l2",
      title: "Two Pointers, Prefix Sums and Sliding Windows",
      minutes: 35,
      summary:
        "Four array patterns that turn nested loops into single sweeps — over sorted series lists, dose logs and image rows.",
      body: [
        {
          t: "p",
          text: "The dose log for a shift is one float per hour. The charge tech asks four questions in a row: which hours did both scanners run, what was the total dose between 09:00 and 13:00, what does the protocol change add to the afternoon, and what was the worst three-hour stretch? None of them needs a nested loop, and all four are patterns you will reuse for the rest of your career.",
        },
        { t: "h", text: "Two pointers" },
        {
          t: "p",
          text: "When the data is **sorted**, two indices can walk it once. To merge two sorted series-time lists, compare the heads, take the smaller, advance that pointer: `O(n + m)` instead of building a combined list and sorting it again. To remove duplicates from a sorted list in place, keep a write index and a read index; whenever the read value differs from the last written value, write it and advance. No second list, no `in` check, one pass.",
        },
        {
          t: "note",
          kind: "mri",
          title: "Sorted is a promise, not a guess",
          text: "Series numbers and acquisition times arrive sorted from the modality, which is exactly why these patterns fit. The moment someone concatenates two exports, the promise breaks and the two-pointer result is quietly wrong. Assert the precondition or sort first; do not hope.",
        },
        { t: "h", text: "Prefix sums" },
        {
          t: "p",
          text: "Build one array where `prefix[i]` is the total of the first `i` values. Then the sum of any inclusive range `lo..hi` is `prefix[hi + 1] - prefix[lo]` — one subtraction, `O(1)`, no matter how long the range. The build is `O(n)` and the array costs `O(n)` memory. This is the one-dimensional version of the integral image you built in Module 2, and the same trade applies: pay once at build time, answer many queries cheaply.",
        },
        { t: "h", text: "Difference arrays" },
        {
          t: "p",
          text: "Now the inverse problem: many range updates, one final read. Applying a protocol-level adjustment to hours 2 through 4 means adding a value to a slice of the array. Doing that literally is `O(length)` per change. Instead, record `+delta` at the start index and `-delta` just past the end, then run one prefix sum at the end. Each update is `O(1)` and the materialisation is `O(n)` once — the standard trick behind window/level look-up tables and calendar-style overlays.",
        },
        { t: "h", text: "Sliding window maximum" },
        {
          t: "p",
          text: "The worst three-hour stretch is the maximum of every window of size three. Recomputing each window is `O(n·k)`. A **monotonic deque** of indices does it in `O(n)`: pop smaller values off the back before pushing the new index, and pop the front when it falls out of the window. The deque holds candidates in decreasing order, so the front is always the current maximum. It is a queue with one extra rule, which is why Module 4 made you build a deque by hand.",
        },
        {
          t: "table",
          head: ["Pattern", "Question", "Cost"],
          rows: [
            ["Two pointers", "merge sorted lists, dedupe in place", "`O(n + m)`"],
            ["Prefix sums", "sum of any range after one build", "`O(n)` build, `O(1)` query"],
            ["Difference array", "add a value to many ranges", "`O(1)` per range, `O(n)` final pass"],
            ["Monotonic deque", "max of every window of size k", "`O(n)` total"],
          ],
        },
        {
          t: "note",
          kind: "warn",
          title: "Off-by-one lives in this lesson",
          text: "Decide once whether your ranges are inclusive and write it in the docstring. Half of all prefix-sum bugs are a missing `+1`; the other half are an off-by-one in the window's left edge. Print a three-element example and check it by hand before you trust the loop.",
        },
        {
          t: "p",
          text: "The interview sentence: **prefix sums trade one build pass for constant-time range queries, and a monotonic deque trades a heap for linear-time window maxima.**",
        },
      ],
      code: {
        filename: "window_tools.py",
        caption:
          "Five small functions, five printed answers. Change the inputs and predict the output before you run it.",
        source: String.raw`"""Four array patterns that answer four questions about a shift."""

from collections import deque


def merge_series(a: list[int], b: list[int]) -> list[int]:
    """Two pointers: merge two sorted lists in O(len(a) + len(b))."""
    out: list[int] = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    out.extend(a[i:])
    out.extend(b[j:])
    return out


def dedupe(values: list[int]) -> list[int]:
    """Write index: remove duplicates in place, no second list."""
    write = 0
    for read in range(len(values)):
        if read == 0 or values[read] != values[write - 1]:
            values[write] = values[read]
            write += 1
    del values[write:]
    return values


def prefix_sums(values: list[float]) -> list[float]:
    out = [0.0]
    for v in values:
        out.append(out[-1] + v)
    return out


def range_sum(prefix: list[float], lo: int, hi: int) -> float:
    """Inclusive lo..hi, in constant time."""
    return prefix[hi + 1] - prefix[lo]


def apply_adjustments(hours: int, changes: list[tuple[int, int, float]]) -> list[float]:
    """Difference array: each inclusive range update costs O(1)."""
    diff = [0.0] * (hours + 1)
    for lo, hi, delta in changes:
        diff[lo] += delta
        diff[hi + 1] -= delta
    out: list[float] = []
    running = 0.0
    for i in range(hours):
        running += diff[i]
        out.append(round(running, 2))
    return out


def window_max(values: list[int], k: int) -> list[int]:
    """Monotonic deque of indices: O(n) for the whole sweep."""
    dq: deque[int] = deque()
    out: list[int] = []
    for i, v in enumerate(values):
        while dq and values[dq[-1]] <= v:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            out.append(values[dq[0]])
    return out


if __name__ == "__main__":
    print("merged:", merge_series([7, 12, 18, 25], [9, 15, 21]))
    print("deduped:", dedupe([1042, 1042, 1043, 1045, 1045, 1045, 1048]))

    dose = [1.2, 0.8, 1.5, 0.0, 2.1, 1.4, 0.6, 1.0]
    prefix = prefix_sums(dose)
    print("prefix:", [round(v, 1) for v in prefix])
    print("dose 2..5:", round(range_sum(prefix, 2, 5), 2))

    print("adjustments:", apply_adjustments(8, [(2, 4, 1.5), (5, 7, -0.5)]))
    print("window max k=3:", window_max([3, 1, 4, 1, 5, 9, 2, 6], 3))
`,
      },
      quiz: [
        {
          q: "After an O(n) build, what does a prefix-sum range query cost?",
          options: ["O(1)", "O(log n)", "O(n)", "O(k) for a range of length k"],
          answer: 0,
          why: "The prefix array stores cumulative totals, so any inclusive range is one subtraction: prefix[hi + 1] - prefix[lo]. That is the whole trade: memory and a build pass for constant-time queries.",
        },
        {
          q: "You need to add 2 mGy to hours 3 through 9 of an eight-hour log. Why a difference array?",
          options: [
            "It stores the values sorted so the update is binary search",
            "It records the change at two boundaries, so the update is O(1) and one final pass applies everything",
            "It compresses the array with run-length encoding",
            "It avoids floating point error",
          ],
          answer: 1,
          why: "Two boundary writes encode the whole range: +2 at the start and -2 after the end. Summing the differences once at the end materialises every update in O(n), instead of O(range) per change.",
        },
        {
          q: "Why does the sliding-window maximum deque store indices instead of values?",
          options: [
            "Indices are smaller integers",
            "So expired entries can be removed when their index leaves the window",
            "Because Python cannot compare floats",
            "To keep the deque sorted by value",
          ],
          answer: 1,
          why: "You need to know when the front candidate has fallen out of the window, and only the index tells you that. Values alone cannot distinguish two equal maxima at different positions.",
        },
      ],
      exercise: {
        title: "Bound the dose window",
        prompt:
          "Two questions from the same shift: the longest stretch of hours whose total dose stays under a limit, and the maximum dose in every three-hour window. Implement the first with two pointers and the second with a deque, then print both.",
        tasks: [
          "Grow the right pointer, add to the running sum, and shrink from the left while the sum exceeds the limit.",
          "Track the best length and its start index.",
          "Print the longest window and the window maxima.",
        ],
        starter: String.raw`"""Starter: longest bounded-dose window and rolling maxima."""

DOSE = [1.2, 0.8, 1.5, 0.0, 2.1, 1.4, 0.6, 1.0]
LIMIT = 3.5


def longest_under(values, limit):
    """Return (length, start) of the longest window with sum <= limit."""
    best_len = 0
    best_start = 0
    # Two pointers here.
    return best_len, best_start


def window_max(values, k):
    """Return the maximum of every window of size k."""
    return []


if __name__ == "__main__":
    length, start = longest_under(DOSE, LIMIT)
    print("longest:", length, "hours from index", start)
    print("maxima:", window_max(DOSE, 3))
`,
        solution: String.raw`"""Longest bounded-dose window and rolling maxima."""

from collections import deque

DOSE = [1.2, 0.8, 1.5, 0.0, 2.1, 1.4, 0.6, 1.0]
LIMIT = 3.5


def longest_under(values: list[float], limit: float) -> tuple[int, int]:
    """Two pointers: both ends only move forward, so the total work is O(n)."""
    left = 0
    running = 0.0
    best_len = 0
    best_start = 0
    for right, v in enumerate(values):
        running += v
        while running > limit and left <= right:
            running -= values[left]
            left += 1
        if right - left + 1 > best_len:
            best_len = right - left + 1
            best_start = left
    return best_len, best_start


def window_max(values: list[float], k: int) -> list[float]:
    dq: deque[int] = deque()
    out: list[float] = []
    for i, v in enumerate(values):
        while dq and values[dq[-1]] <= v:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            out.append(values[dq[0]])
    return out


if __name__ == "__main__":
    length, start = longest_under(DOSE, LIMIT)
    print("longest:", length, "hours from index", start)
    print("maxima:", window_max(DOSE, 3))
`,
        expected: "longest: 4 hours from index 0\nmaxima: [1.5, 1.5, 2.1, 2.1, 2.1, 1.4]",
      },
      takeaways: [
        "Two pointers turn sorted-data nested loops into a single pass.",
        "Prefix sums give O(1) range queries after one O(n) build.",
        "Difference arrays make range updates O(1) and defer the work to one final pass.",
        "A monotonic deque finds every window maximum in O(n) total.",
      ],
    },
    {
      id: "m10-l3",
      title: "Bits, Tries and Caches",
      minutes: 40,
      summary:
        "Pack protocol flags into one integer, autocomplete protocols with a trie, and keep the last reconstructions with an LRU cache.",
      body: [
        {
          t: "p",
          text: "Three requests land in one afternoon. The protocol editor needs four on/off options stored as one database column instead of four. The booking screen needs an autocomplete that suggests protocol names as the tech types. The viewer needs to keep the last few reconstructions in memory and drop the least recently used one when it is full. Different problems, same module: small structures with sharp costs.",
        },
        { t: "h", text: "One integer, many flags" },
        {
          t: "p",
          text: "A boolean per option costs a column, a migration and a bug when someone adds a fifth. A **bit mask** packs all of them into one integer: option `k` is `1 << k`. Test with `mask & bit`, set with `mask | bit`, clear with `mask & ~bit`, toggle with `mask ^ bit`. Four flags fit in four bits, which means one small integer that can be indexed and compared.",
        },
        {
          t: "p",
          text: "XOR has a party trick worth knowing: `a ^ a = 0` and `a ^ 0 = a`, so XORing a list where every value appears twice leaves exactly the unpaired value. In imaging QA that finds the slice missing its duplicate in a paired acquisition, in `O(n)` time and `O(1)` memory. It only works because the pairs cancel — do not reach for it when values can appear three times.",
        },
        { t: "h", text: "Tries: autocomplete in O(length)" },
        {
          t: "p",
          text: "A **trie** is a tree of characters. Each node has a dictionary of children and an optional stored phrase marking the end of a word. Inserting walks the characters, creating nodes as needed. Looking up a prefix walks the same characters, then collects everything below. The cost depends on the length of the prefix, not on how many protocols exist — which is why it beats scanning a list of ten thousand names.",
        },
        {
          t: "note",
          kind: "mri",
          title: "Why protocol names deserve a trie",
          text: "Departments accumulate hundreds of protocol variants — `AX T2 FS`, `AX T2 FS tra`, `AX T2 FS tra +C`. All of them share long prefixes. A trie stores that sharing once instead of repeating it in every string comparison, and it gives you a natural place to attach metadata like default TR and TE.",
        },
        { t: "h", text: "LRU: a dictionary plus a linked list" },
        {
          t: "p",
          text: "A cache with a fixed capacity must evict something. **Least recently used** is the usual policy: drop the entry nobody has touched for longest. The implementation is two structures working together — a dictionary for `O(1)` lookup and a doubly linked list for recency order. A hit unlinks the node and pushes it to the front; a miss inserts at the front and, if the cache is over capacity, unlinks the node at the back. Both operations are `O(1)` because the node stores its own neighbours.",
        },
        {
          t: "p",
          text: "Python's `OrderedDict` does this for you, and `functools.lru_cache` uses the same idea. Build it by hand once so the decorator stops being magic — and so you can answer the interview question about why a plain list cannot do it in `O(1)`.",
        },
        { t: "h", text: "Streaming statistics" },
        {
          t: "p",
          text: "One more pattern from the same family: you have a stream of dose readings and cannot store them all. **Welford's algorithm** computes the mean and variance in one pass with constant memory, updating the mean incrementally instead of summing a giant list. It is the reason a monitor can show a running standard deviation without keeping every sample.",
        },
        {
          t: "code",
          filename: "welford.py",
          caption: "Two accumulators, one pass, no stored samples — the running variance update.",
          code: String.raw`def running_stats(values: list[float]) -> tuple[float, float]:
    """Welford: mean and variance in one pass, constant memory."""
    mean = 0.0
    m2 = 0.0
    for i, x in enumerate(values, start=1):
        delta = x - mean
        mean += delta / i
        m2 += delta * (x - mean)
    return mean, m2 / len(values)


doses = [1.2, 0.8, 1.5, 1.1, 0.9]
mean, var = running_stats(doses)
print(f"mean {mean:.3f} mGy, variance {var:.3f}")
`,
        },
        {
          t: "table",
          head: ["Tool", "Operation", "Cost"],
          rows: [
            ["Bit mask", "test, set, clear or toggle one flag", "`O(1)`"],
            ["Trie", "insert or walk a prefix", "`O(length of the string)`"],
            ["LRU cache", "get or put with eviction", "`O(1)` average"],
            ["Welford", "running mean and variance", "`O(1)` memory"],
          ],
        },
        {
          t: "p",
          text: "The interview sentence: **a trie trades memory for prefix-time lookups, and an LRU cache is a hash map plus a doubly linked list so both lookup and eviction stay constant time.**",
        },
      ],
      code: {
        filename: "toolkit.py",
        caption:
          "Watch the trie return phrases in alphabetical order, and the cache evict exactly the entry the policy promises.",
        source: String.raw`"""Bit flags, a trie and an LRU cache: three tools you will meet in real code."""

FAT_SAT = 1 << 0
FS = 1 << 1
MTC = 1 << 2
EPI = 1 << 3
FLAGS = [("fat sat", FAT_SAT), ("FS", FS), ("MTC", MTC), ("EPI", EPI)]


def describe(mask: int) -> list[str]:
    """Every option whose bit is set in the mask."""
    return [name for name, bit in FLAGS if mask & bit]


def xor_unpaired(slice_numbers: list[int]) -> int:
    """Every slice appears twice except one; equal pairs cancel under XOR."""
    acc = 0
    for n in slice_numbers:
        acc ^= n
    return acc


class TrieNode:
    __slots__ = ("children", "phrase")

    def __init__(self) -> None:
        self.children: dict[str, TrieNode] = {}
        self.phrase: str | None = None


class Trie:
    """Protocol autocomplete: walk the prefix, then collect what is below it."""

    def __init__(self) -> None:
        self.root = TrieNode()

    def insert(self, phrase: str) -> None:
        node = self.root
        for ch in phrase.lower():
            node = node.children.setdefault(ch, TrieNode())
        node.phrase = phrase

    def _collect(self, node: TrieNode, out: list[str], limit: int) -> None:
        if len(out) >= limit:
            return
        if node.phrase is not None:
            out.append(node.phrase)
        for ch in sorted(node.children):
            self._collect(node.children[ch], out, limit)

    def complete(self, prefix: str, limit: int = 4) -> list[str]:
        node = self.root
        for ch in prefix.lower():
            if ch not in node.children:
                return []
            node = node.children[ch]
        out: list[str] = []
        self._collect(node, out, limit)
        return out


class _Node:
    __slots__ = ("key", "value", "prev", "next")

    def __init__(self, key: str = "", value: str = "") -> None:
        self.key = key
        self.value = value
        self.prev: _Node | None = None
        self.next: _Node | None = None


class LRUCache:
    """Dict for lookup, doubly linked list for recency. Both O(1)."""

    def __init__(self, capacity: int) -> None:
        self.capacity = capacity
        self.nodes: dict[str, _Node] = {}
        self.head = _Node()                 # most recently used side
        self.tail = _Node()                 # least recently used side
        self.head.next = self.tail
        self.tail.prev = self.head
        self.hits = 0
        self.misses = 0

    def _unlink(self, node: _Node) -> None:
        node.prev.next = node.next
        node.next.prev = node.prev

    def _push_front(self, node: _Node) -> None:
        node.next = self.head.next
        node.prev = self.head
        self.head.next.prev = node
        self.head.next = node

    def get(self, key: str) -> str | None:
        node = self.nodes.get(key)
        if node is None:
            self.misses += 1
            return None
        self.hits += 1
        self._unlink(node)
        self._push_front(node)              # a hit makes it most recent
        return node.value

    def put(self, key: str, value: str) -> None:
        node = self.nodes.get(key)
        if node is not None:
            node.value = value
            self._unlink(node)
            self._push_front(node)
            return
        node = _Node(key, value)
        self.nodes[key] = node
        self._push_front(node)
        if len(self.nodes) > self.capacity:
            lru = self.tail.prev             # just before the sentinel
            self._unlink(lru)
            del self.nodes[lru.key]

    def hit_rate(self) -> float:
        total = self.hits + self.misses
        return round(self.hits / total, 2) if total else 0.0


if __name__ == "__main__":
    options = FAT_SAT | FS | EPI
    print("options:", options, "=", describe(options))
    print("MTC on?", bool(options & MTC))
    print("unpaired slice:", xor_unpaired([11, 4, 7, 4, 9, 11, 7]))

    trie = Trie()
    for phrase in ["AX T2", "AX T1", "AX T2 FS", "SAG T2", "SAG T1 post", "COR T2"]:
        trie.insert(phrase)
    print("AX T ->", trie.complete("AX T"))
    print("SAG  ->", trie.complete("SAG"))
    print("COR T1 ->", trie.complete("COR T1"))

    cache = LRUCache(2)
    cache.put("T2 AX", "recon-a")
    cache.put("T1 AX", "recon-b")
    print("get T2 AX:", cache.get("T2 AX"))
    cache.put("T2 SAG", "recon-c")       # evicts T1 AX, the least recent
    print("get T1 AX:", cache.get("T1 AX"))
    print("get T2 SAG:", cache.get("T2 SAG"))
    print(f"hits={cache.hits} misses={cache.misses} rate={cache.hit_rate()}")
`,
      },
      quiz: [
        {
          q: "What does `mask & (1 << 2)` tell you?",
          options: [
            "The value of the third option",
            "Whether the bit for option 2 is set",
            "The number of options set",
            "The value shifted left by two",
          ],
          answer: 1,
          why: "AND keeps only the bit in common. A non-zero result means that bit is set; zero means it is clear. `1 << 2` is the mask for the third flag (counting from zero).",
        },
        {
          q: "Why does the LRU cache need a doubly linked list as well as a dict?",
          options: [
            "The dict stores values and the list stores keys",
            "The dict gives O(1) lookup; the list gives O(1) unlink and reordering by recency",
            "The list keeps the cache sorted alphabetically",
            "Python dicts cannot be resized",
          ],
          answer: 1,
          why: "Eviction needs the least recently used node and needs to move a hit to the front. A node with prev and next pointers does both in constant time; a list would need a scan to find the key.",
        },
        {
          q: "How long does a trie lookup for a prefix of length L take?",
          options: ["O(1)", "O(L)", "O(n) for n stored phrases", "O(log n)"],
          answer: 1,
          why: "You walk one node per character, so the walk is O(L) regardless of how many phrases are stored. Collecting the matches below the prefix is extra, bounded by the number of results.",
        },
      ],
      exercise: {
        title: "Count the completions",
        prompt:
          "The booking screen needs a number next to each suggestion, and the viewer wants a cache hit-rate line. Add `count(prefix)` to the trie and a `report()` method to the cache, then print both for a small demo.",
        tasks: [
          "Make `count(prefix)` return how many stored phrases start with the prefix.",
          "Add `report()` returning hits, misses and the hit rate.",
          "Run the demo and check the counts by hand.",
        ],
        starter: String.raw`"""Starter: add prefix counting and a cache report."""

PHRASES = ["AX T2", "AX T1", "AX T2 FS", "SAG T2", "SAG T1 post", "COR T2"]


class TrieNode:
    def __init__(self):
        self.children = {}
        self.phrase = None


class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, phrase):
        node = self.root
        for ch in phrase.lower():
            node = node.children.setdefault(ch, TrieNode())
        node.phrase = phrase

    def count(self, prefix):
        # Return how many phrases begin with prefix.
        return 0


class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.values = {}
        self.hits = 0
        self.misses = 0

    def get(self, key):
        if key in self.values:
            self.hits += 1
            self.values[key] = self.values.pop(key)
            return self.values[key]
        self.misses += 1
        return None

    def put(self, key, value):
        self.values.pop(key, None)
        self.values[key] = value
        if len(self.values) > self.capacity:
            oldest = next(iter(self.values))
            del self.values[oldest]

    def report(self):
        # Return a one-line string: hits, misses, rate.
        return "report not implemented"


if __name__ == "__main__":
    trie = Trie()
    for p in PHRASES:
        trie.insert(p)
    print("AX T count:", trie.count("AX T"))
    print("SAG count:", trie.count("SAG"))

    cache = LRUCache(2)
    cache.put("T2 AX", "a")
    cache.put("T1 AX", "b")
    cache.get("T2 AX")
    cache.put("T2 SAG", "c")
    cache.get("T1 AX")
    print(cache.report())
`,
        solution: String.raw`"""Prefix counting and a cache hit-rate report."""

PHRASES = ["AX T2", "AX T1", "AX T2 FS", "SAG T2", "SAG T1 post", "COR T2"]


class TrieNode:
    def __init__(self):
        self.children = {}
        self.phrase = None


class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, phrase):
        node = self.root
        for ch in phrase.lower():
            node = node.children.setdefault(ch, TrieNode())
        node.phrase = phrase

    def _count(self, node) -> int:
        total = 1 if node.phrase is not None else 0
        for child in node.children.values():
            total += self._count(child)
        return total

    def count(self, prefix: str) -> int:
        node = self.root
        for ch in prefix.lower():
            if ch not in node.children:
                return 0
            node = node.children[ch]
        return self._count(node)


class LRUCache:
    def __init__(self, capacity: int) -> None:
        self.capacity = capacity
        self.values: dict[str, str] = {}
        self.hits = 0
        self.misses = 0

    def get(self, key: str) -> str | None:
        if key in self.values:
            self.hits += 1
            self.values[key] = self.values.pop(key)   # move to the MRU end
            return self.values[key]
        self.misses += 1
        return None

    def put(self, key: str, value: str) -> None:
        self.values.pop(key, None)
        self.values[key] = value
        if len(self.values) > self.capacity:
            oldest = next(iter(self.values))
            del self.values[oldest]

    def report(self) -> str:
        total = self.hits + self.misses
        rate = round(self.hits / total, 2) if total else 0.0
        return f"hits={self.hits} misses={self.misses} rate={rate}"


if __name__ == "__main__":
    trie = Trie()
    for p in PHRASES:
        trie.insert(p)
    print("AX T count:", trie.count("AX T"))
    print("SAG count:", trie.count("SAG"))

    cache = LRUCache(2)
    cache.put("T2 AX", "a")
    cache.put("T1 AX", "b")
    cache.get("T2 AX")
    cache.put("T2 SAG", "c")
    cache.get("T1 AX")
    print(cache.report())
`,
        expected: "AX T count: 3\nSAG count: 2\nhits=1 misses=1 rate=0.5",
      },
      takeaways: [
        "Bit masks pack many booleans into one integer; test, set and clear are constant time.",
        "A trie turns prefix search into a walk whose cost depends on the prefix, not the corpus.",
        "An LRU cache is a hash map for lookup plus a doubly linked list for recency.",
        "Welford keeps a running mean and variance in constant memory, one pass, no stored samples.",
      ],
    },
  ],
  lab: {
    title: "Run a day of requests",
    brief:
      "Take the seven requests, book the maximum number on one scanner, then add a second scanner and compare utilisation. The starter books a single room; your job is to add the greedy scan and the room assignment.",
    steps: [
      {
        title: "Book one scanner",
        text: "Sort by finish time and take compatible requests. Print the schedule in clock time and count the booked minutes.",
      },
      {
        title: "Add the second room",
        text: "Use the heap assignment from the exercise. Print each room's exams and its utilisation as booked minutes over 180.",
      },
      {
        title: "Test the edge cases",
        text: "Remove the 07:00 request and confirm the greedy schedule changes. Add a zero-length request and decide what should happen.",
      },
      {
        title: "Write the trade-off",
        text: "One paragraph: when would you rather maximise the number of exams, and when would you rather maximise priority? Which one is module 9's job?",
      },
    ],
    code: {
      filename: "lab_day.py",
      caption: "A runnable single-scanner baseline to extend.",
      source: String.raw`"""Lab: book a day of add-on requests on one scanner, then two."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Request:
    patient: str
    start: int
    end: int
    protocol: str


REQUESTS = [
    Request("MR-1042", 0, 45, "MR brain w/o"),
    Request("MR-1043", 30, 60, "MR lumbar spine"),
    Request("MR-1044", 50, 80, "MR knee w/o"),
    Request("MR-1045", 60, 150, "MR liver with contrast"),
    Request("MR-1046", 90, 120, "MR wrist w/o"),
    Request("MR-1047", 120, 150, "MR shoulder arthrogram"),
    Request("MR-1048", 150, 180, "MR brain w/ + w/o"),
]
DAY_MINUTES = 180


def book_all(requests: list[Request]) -> list[Request]:
    chosen: list[Request] = []
    last_end = 0
    for req in sorted(requests, key=lambda r: r.end):
        if req.start >= last_end:
            chosen.append(req)
            last_end = req.end
    return chosen


if __name__ == "__main__":
    booked = book_all(REQUESTS)
    print("one scanner")
    for req in booked:
        print(f"  {req.start:>3}-{req.end:<3}  {req.patient}  {req.protocol}")
    used = sum(r.end - r.start for r in booked)
    print(f"  {len(booked)} exams, {used}/{DAY_MINUTES} minutes")
    print()
    print("now add a second room and report utilisation per room")
`,
    },
  },
};
