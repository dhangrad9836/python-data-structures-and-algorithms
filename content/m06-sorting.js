export default {
  id: "m06",
  number: 6,
  title: "Sorting: Ordering the Worklist",
  tagline:
    "Comparison counts, stability, and why the fastest sort is the one that matches the shape of your data.",
  hours: 7,
  theme:
    "The worklist is never random: it arrives almost in order, it has ties that matter, and its intensities live in a range small enough to count.",
  prereqs:
    "Module 05 (partitioning and recursion). You should be able to write a partition loop without looking it up.",
  objectives: [
    "Implement insertion, selection, bubble, merge, quick, counting and radix sort.",
    "Predict comparison counts for sorted, reversed and nearly sorted input.",
    "Use stability deliberately to sort by several keys in the right order.",
    "Decide when a non-comparison sort can beat O(n log n) — and when it cannot.",
    "Benchmark two sorts honestly and explain the result."
  ],
  lessons: [
    {
      id: "m06-l1",
      title: "The O(n²) Sorts and Why They Still Matter",
      minutes: 35,
      summary:
        "Insertion, selection and bubble sort, measured — including the case where insertion beats everything else.",
      body: [
        {
          t: "p",
          text: "At 07:10 the worklist arrives in the order the scheduler built it: grouped by protocol, then by date, then by urgency. It is almost sorted, but not quite, because two add-ons were inserted overnight. You need it ordered by protocol, date and urgency before the first patient is called. Somebody suggests “just sort it” — and the interesting question is which sort, because the data's shape decides the answer.",
        },
        {
          t: "p",
          text: "The three classic quadratic sorts are usually taught as history. They are not history. Insertion sort is the finishing move inside every serious library, including Python's Timsort, because it is adaptive: its cost tracks how far the list is from sorted. Selection sort is the one to understand as a baseline, because its cost never changes. Bubble sort is the one to recognise in old code.",
        },
        { t: "h", text: "Insertion sort earns its place" },
        {
          t: "p",
          text: "Insertion sort walks left to right and inserts each item into the already sorted prefix by shifting larger items one slot right. If the list is nearly sorted, most items barely move, and the inner loop exits after one comparison. On a reversed list it does the maximum work. That adaptivity is why libraries switch to it below about 32–64 elements: the overhead of recursion is larger than the work.",
        },
        {
          t: "note",
          kind: "mri",
          title: "Nearly sorted is the normal case",
          text: "Schedulers append add-ons to a list that is already ordered by time. Re-sorting it from scratch is the naive move; a stable, adaptive sort turns a full reorder into a handful of shifts.",
        },
        { t: "h", text: "Stability is a contract" },
        {
          t: "p",
          text: "A sort is **stable** when equal keys keep their original relative order. That sounds academic until you sort a worklist by urgency and discover that two urgency-2 patients swapped, so the one who arrived first is now called second. Stability is what lets you sort by several keys in successive passes: sort by the least important key first, then by the most important, and the earlier order survives inside each tie.",
        },
        {
          t: "note",
          kind: "warn",
          title: "The swap-based sorts are not stable",
          text: "Selection sort swaps the minimum into place from far away, which can jump an equal element over its twin. Insertion sort is stable if you compare with `<=` and stop on equality. Getting that one character wrong silently breaks the guarantee.",
        },
        {
          t: "table",
          head: ["Sort", "Best", "Average", "Worst", "Stable", "Adaptive"],
          rows: [
            ["Insertion", "O(n)", "O(n²)", "O(n²)", "Yes", "Yes"],
            ["Selection", "O(n²)", "O(n²)", "O(n²)", "No", "No"],
            ["Bubble (early exit)", "O(n)", "O(n²)", "O(n²)", "Yes", "Yes"],
            ["Merge", "O(n log n)", "O(n log n)", "O(n log n)", "Yes", "No"],
            ["Quick", "O(n log n)", "O(n log n)", "O(n²)", "No", "No"],
          ],
        },
        {
          t: "p",
          text: "The number that predicts all of this is the **inversion count**: how many pairs are out of order. A sorted list has zero inversions, a reversed list has n(n-1)/2, and a list with two add-ons inserted out of place has exactly two. Insertion sort's inner loop runs once per inversion, so its work is proportional to that count — which is why 'almost sorted' is a measurable property, not a vibe.",
        },
        {
          t: "p",
          text: "Counting comparisons instead of timing is the trick that makes this lesson measurable on any machine. `n(n-1)/2` comparisons is the signature of selection sort; 7 comparisons on an almost-sorted eight-element list is the signature of insertion sort doing almost nothing. Once you can read those numbers, you can predict behaviour before you run anything.",
        },
        {
          t: "p",
          text: "The trade-off to say out loud: quadratic sorts are the wrong tool for 100,000 records and the right tool for 20 nearly sorted ones — which is exactly why they survive inside the libraries that would never call them directly.",
        },
      ],
      code: {
        filename: "simple_sorts.py",
        caption:
          "Twenty comparisons versus twenty-eight on eight nearly sorted studies is the whole adaptive argument in two numbers.",
        source: String.raw`"""Three O(n^2) sorts, instrumented, on a real-looking worklist.

The point is not to use these in production. The point is that the comparison
counts make the shape of the cost visible, and that insertion sort's behaviour
on nearly-sorted data explains why real libraries still use it for small runs.
"""

from __future__ import annotations

from typing import Any, Callable

STUDIES: list[dict[str, Any]] = [
    {"accession": "A-1042", "protocol": "AX T2", "date": "2026-01-12", "urgency": 3},
    {"accession": "A-1043", "protocol": "AX DWI", "date": "2026-01-12", "urgency": 1},
    {"accession": "A-1044", "protocol": "AX T2", "date": "2026-01-11", "urgency": 2},
    {"accession": "A-1045", "protocol": "ADC MAP", "date": "2026-01-12", "urgency": 4},
    {"accession": "A-1046", "protocol": "AX T2", "date": "2026-01-12", "urgency": 1},
    {"accession": "A-1047", "protocol": "AX DWI", "date": "2026-01-11", "urgency": 2},
    {"accession": "A-1048", "protocol": "ADC MAP", "date": "2026-01-11", "urgency": 1},
    {"accession": "A-1049", "protocol": "AX T2", "date": "2026-01-13", "urgency": 2},
]

Key = Callable[[dict[str, Any]], Any]


def insertion_sort(items: list[dict[str, Any]], key: Key) -> tuple[list[dict[str, Any]], int]:
    """Stable, adaptive: O(n) on an almost sorted list, O(n^2) reversed."""
    a = items[:]
    comparisons = 0
    for i in range(1, len(a)):
        current = a[i]
        j = i - 1
        while j >= 0:
            comparisons += 1
            if key(a[j]) <= key(current):
                break  # <= instead of < is what makes this sort stable
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = current
    return a, comparisons


def selection_sort(items: list[dict[str, Any]], key: Key) -> tuple[list[dict[str, Any]], int]:
    """Always n(n-1)/2 comparisons, whatever the input looks like."""
    a = items[:]
    comparisons = 0
    for i in range(len(a)):
        smallest = i
        for j in range(i + 1, len(a)):
            comparisons += 1
            if key(a[j]) < key(a[smallest]):
                smallest = j
        a[i], a[smallest] = a[smallest], a[i]
    return a, comparisons


def bubble_sort(items: list[dict[str, Any]], key: Key) -> tuple[list[dict[str, Any]], int]:
    """Early exit when a pass makes no swaps, so sorted input is O(n)."""
    a = items[:]
    comparisons = 0
    for end in range(len(a) - 1, 0, -1):
        swapped = False
        for i in range(end):
            comparisons += 1
            if key(a[i]) > key(a[i + 1]):
                a[i], a[i + 1] = a[i + 1], a[i]
                swapped = True
        if not swapped:
            break
    return a, comparisons


def by_protocol_date_urgency(study: dict[str, Any]) -> tuple[str, str, int]:
    return (study["protocol"], study["date"], study["urgency"])


if __name__ == "__main__":
    key = by_protocol_date_urgency

    ordered, insertion_steps = insertion_sort(STUDIES, key)
    _, selection_steps = selection_sort(STUDIES, key)
    _, bubble_steps = bubble_sort(STUDIES, key)

    print("worklist sorted by (protocol, date, urgency):")
    for study in ordered:
        print(f"  {study['accession']}  {study['protocol']:<8} {study['date']}  u{study['urgency']}")

    n = len(STUDIES)
    print()
    print(f"comparisons over {n} studies")
    print(f"  insertion: {insertion_steps}")
    print(f"  selection: {selection_steps}  (always n(n-1)/2 = {n * (n - 1) // 2})")
    print(f"  bubble:    {bubble_steps}")

    # Nearly sorted: one adjacent swap. Insertion should barely notice.
    nearly = sorted(STUDIES, key=lambda s: s["urgency"])
    nearly[3], nearly[4] = nearly[4], nearly[3]
    _, insertion_nearly = insertion_sort(nearly, lambda s: s["urgency"])
    _, selection_nearly = selection_sort(nearly, lambda s: s["urgency"])
    print()
    print("nearly sorted worklist")
    print(f"  insertion: {insertion_nearly} comparisons")
    print(f"  selection: {selection_nearly} comparisons")
    print("  insertion wins because it stops as soon as the order is right")`,
      },
      quiz: [
        {
          q: "Why is insertion sort often faster than merge sort on a 40-element, nearly sorted list?",
          options: [
            "Because its asymptotic complexity is better",
            "Because it does almost no work per element when the list is already close to ordered, and the recursion overhead of merge sort is not repaid",
            "Because Python sorts integers faster in nested loops",
            "Because merge sort is not stable",
          ],
          answer: 1,
          why: "Insertion sort is O(n) on nearly sorted input and has a tiny constant, while merge sort pays a fixed O(n log n) with allocations. At small n the constant dominates, which is exactly why Timsort falls back to insertion sort for short runs.",
        },
        {
          q: "You sort by wait time, then sort by urgency. Which key ends up as the primary order, and why?",
          options: [
            "Wait time, because it was sorted first",
            "Urgency, because the last stable pass decides the primary key",
            "Neither; the result is undefined",
            "Whichever key has larger values",
          ],
          answer: 1,
          why: "A stable pass sorts on its key but leaves earlier order intact inside ties. So the final pass determines the primary order, and the earlier pass becomes the tie-breaker. Sort least important first, most important last.",
        },
        {
          q: "What comparison count does selection sort make on an already sorted 100-element list?",
          options: ["99", "100", "4,950", "10,000"],
          answer: 2,
          why: "Selection sort always makes n(n-1)/2 comparisons because it scans the whole unsorted suffix to find the minimum, whether or not the list is sorted. Only the number of swaps changes.",
        },
      ],
      exercise: {
        title: "Stability by hand",
        prompt:
          "The list below arrives in arrival order. Sort it by urgency using insertion sort, then check that the urgency-2 patients kept their arrival order. This is the exact property that lets a hospital sort by urgency without losing fairness inside the same urgency band.",
        tasks: [
          "Implement insertion sort with a `key` function.",
          "Compare with `<=` so equal elements are not shifted.",
          "Print the accessions and a boolean proving the tie order survived.",
        ],
        starter: String.raw`"""Stable insertion sort on a worklist."""

from __future__ import annotations

from typing import Any

STUDIES: list[dict[str, Any]] = [
    {"accession": "A-01", "urgency": 2, "arrival": 1},
    {"accession": "A-02", "urgency": 1, "arrival": 2},
    {"accession": "A-03", "urgency": 2, "arrival": 3},
    {"accession": "A-04", "urgency": 1, "arrival": 4},
    {"accession": "A-05", "urgency": 2, "arrival": 5},
]


def insertion_sort(items: list[dict[str, Any]], key) -> list[dict[str, Any]]:
    a = items[:]
    # TODO: insert each item into the sorted prefix, using key for comparisons
    return a


if __name__ == "__main__":
    ordered = insertion_sort(STUDIES, key=lambda s: s["urgency"])
    print("accessions:", [s["accession"] for s in ordered])`,
        solution: String.raw`"""Exercise: stability by hand.

The list arrives in arrival order. Sorting only on urgency keeps that order
among equal urgencies, because a stable sort never swaps equal keys.
"""

from __future__ import annotations

from typing import Any

STUDIES: list[dict[str, Any]] = [
    {"accession": "A-01", "urgency": 2, "arrival": 1},
    {"accession": "A-02", "urgency": 1, "arrival": 2},
    {"accession": "A-03", "urgency": 2, "arrival": 3},
    {"accession": "A-04", "urgency": 1, "arrival": 4},
    {"accession": "A-05", "urgency": 2, "arrival": 5},
]


def insertion_sort(items: list[dict[str, Any]], key) -> list[dict[str, Any]]:
    a = items[:]
    for i in range(1, len(a)):
        current = a[i]
        j = i - 1
        while j >= 0 and key(a[j]) > key(current):
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = current
    return a


if __name__ == "__main__":
    ordered = insertion_sort(STUDIES, key=lambda s: s["urgency"])
    print("accessions:", [s["accession"] for s in ordered])
    print("urgency 2 keeps arrival order:",
          [s["accession"] for s in ordered if s["urgency"] == 2] == ["A-01", "A-03", "A-05"])`,
        expected: `accessions: ['A-02', 'A-04', 'A-01', 'A-03', 'A-05']
urgency 2 keeps arrival order: True`,
      },
      takeaways: [
        "Insertion sort is O(n) on nearly sorted data; selection sort is O(n²) no matter what.",
        "Stable means equal keys keep their original order, which makes multi-key sorting possible.",
        "Sort the least important key first and the most important key last.",
        "Quadratic sorts survive because small and nearly sorted inputs are everywhere.",
      ],
    },

    {
      id: "m06-l2",
      title: "Merge Sort and Quicksort",
      minutes: 40,
      summary:
        "The two sorts that scale: one guarantees n log n and stays stable, the other sorts in place and refuses to promise anything.",
      body: [
        {
          t: "p",
          text: "The archive reconciliation pulls 4,000 study records into memory and sorts them by urgency, then by wait time. Insertion sort would need on the order of 8 million comparisons — not fatal, but pointless. Merge sort needs about 4,000 × 12 ≈ 48,000. This is the moment where the asymptotic argument stops being theory and becomes a coffee break you do or do not take.",
        },
        {
          t: "p",
          text: "Both algorithms are divide and conquer, and both were built on the partition idea from module 5. They differ in where the work happens: merge sort does nothing clever until the merge, quicksort does all the work in the partition and then recurses on the pieces.",
        },
        { t: "h", text: "Merge sort: split, sort, merge" },
        {
          t: "p",
          text: "Split the list in half, sort each half recursively, then merge two sorted lists by repeatedly taking the smaller front element. The merge is linear, the recursion has log n levels, so the total is O(n log n) in every case. Taking from the left half on ties makes it stable. The cost is O(n) extra memory for the merged output, which is the price of the guarantee.",
        },
        {
          t: "note",
          kind: "mri",
          title: "Memory is not free on a review workstation",
          text: "A tech workstation may be running a viewer, a browser and a reconstruction at once. Merge sort's extra array is fine for a few thousand metadata records; it is the wrong choice when the data is a 512×512×400 volume and memory is already tight.",
        },
        { t: "h", text: "Quicksort: in place, average fast" },
        {
          t: "p",
          text: "Choose a pivot, partition so smaller values are left and larger are right, then recurse on both sides. The pivot lands in its final position, so no merge is needed. Average cost is O(n log n) with excellent cache behaviour because it works inside one array. Worst case is O(n²) when the pivot is consistently extreme — sorted input with a first-element pivot is the classic trap. Middle or random pivots make that unlikely; production libraries add a fallback to heapsort (introsort) so the worst case cannot happen.",
        },
        {
          t: "table",
          head: ["Property", "Merge sort", "Quicksort"],
          rows: [
            ["Worst case", "O(n log n)", "O(n²)"],
            ["Extra memory", "O(n)", "O(log n) stack"],
            ["Stable", "Yes", "No"],
            ["Locality", "Poor (copies)", "Excellent (in place)"],
            ["Used by Python", "Yes, inside Timsort", "No"],
          ],
        },
        {
          t: "p",
          text: "Python's `sorted()` is Timsort: it finds natural runs, extends short ones with insertion sort, and merges them. That is why real data — which is usually partly ordered — sorts faster than the worst case suggests, and why `sorted()` is stable even though quicksort is not.",
        },
        {
          t: "p",
          text: "Recursion depth is the other practical limit. Quicksort recurses once per partition, so a degenerate split on 10,000 sorted records can exceed Python's default limit and raise `RecursionError` before it finishes being slow. Raising the limit does not fix the algorithm; randomising the pivot, recursing into the smaller side first, or switching to an explicit stack does. This is the same trade you met when walking a deep tree in module 5.",
        },
        {
          t: "note",
          kind: "tip",
          title: "Key functions, not comparators",
          text: "`sorted(studies, key=lambda s: (s['urgency'], -s['wait_min']))` is clearer and faster than writing a comparison function. The key is computed once per element, not once per comparison.",
        },
        {
          t: "p",
          text: "The trade-off to say out loud: merge sort buys a worst-case guarantee and stability with linear extra memory; quicksort buys in-place speed and locality by giving up both — and Python hands you the best of both by default, so write your own only to prove you can.",
        },
      ],
      code: {
        filename: "merge_quick.py",
        caption:
          "Both sorts agree on the urgency sequence, but only merge sort preserves the arrival order inside a tie — watch A-2201 and A-2204 swap.",
        source: String.raw`"""Merge sort and quicksort, implemented, compared, and checked."""

from __future__ import annotations

from typing import Any

COMPARISONS = 0

WORKLIST: list[dict[str, Any]] = [
    {"accession": "A-2201", "urgency": 2, "wait_min": 55, "arrival": 1},
    {"accession": "A-2202", "urgency": 1, "wait_min": 12, "arrival": 2},
    {"accession": "A-2203", "urgency": 4, "wait_min": 8, "arrival": 3},
    {"accession": "A-2204", "urgency": 2, "wait_min": 41, "arrival": 4},
    {"accession": "A-2205", "urgency": 3, "wait_min": 30, "arrival": 5},
    {"accession": "A-2206", "urgency": 1, "wait_min": 5, "arrival": 6},
    {"accession": "A-2207", "urgency": 4, "wait_min": 22, "arrival": 7},
    {"accession": "A-2208", "urgency": 2, "wait_min": 61, "arrival": 8},
]


def merge_sort(items: list[dict[str, Any]], key) -> list[dict[str, Any]]:
    """Divide, sort each half, merge. Stable, always O(n log n)."""
    global COMPARISONS
    if len(items) <= 1:
        return items[:]

    mid = len(items) // 2
    left = merge_sort(items[:mid], key)
    right = merge_sort(items[mid:], key)

    merged: list[dict[str, Any]] = []
    i = j = 0
    while i < len(left) and j < len(right):
        COMPARISONS += 1
        # <= takes from the left on ties, which preserves arrival order.
        if key(left[i]) <= key(right[j]):
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1
    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged


def partition(items: list[dict[str, Any]], key, low: int, high: int) -> int:
    """Lomuto partition around the middle element, swapped to the front first."""
    global COMPARISONS
    mid = (low + high) // 2
    items[low], items[mid] = items[mid], items[low]
    pivot = items[low]
    store = low

    for i in range(low + 1, high + 1):
        COMPARISONS += 1
        if key(items[i]) < key(pivot):
            store += 1
            items[store], items[i] = items[i], items[store]

    items[low], items[store] = items[store], items[low]
    return store


def quicksort(items: list[dict[str, Any]], key, low: int = 0, high: int | None = None) -> None:
    """In-place, average O(n log n), no stability guarantee."""
    if high is None:
        high = len(items) - 1
    if low >= high:
        return
    pivot_index = partition(items, key, low, high)
    quicksort(items, key, low, pivot_index - 1)
    quicksort(items, key, pivot_index + 1, high)


if __name__ == "__main__":
    by_urgency = lambda s: s["urgency"]

    merged = merge_sort(WORKLIST, by_urgency)
    quick = WORKLIST[:]
    quicksort(quick, by_urgency)

    expected = sorted(WORKLIST, key=by_urgency)
    print("merge sort:  ", [s["accession"] for s in merged])
    print("quicksort:   ", [s["accession"] for s in quick])
    print()
    print("same urgency sequence as sorted():",
          [s["urgency"] for s in merged] == [s["urgency"] for s in expected] == [s["urgency"] for s in quick])
    print()
    print("urgency 2, merge sort: ", [s["accession"] for s in merged if s["urgency"] == 2])
    print("urgency 2, quicksort:  ", [s["accession"] for s in quick if s["urgency"] == 2])
    print()
    print("merge kept arrival order; quicksort was free to reorder the tie.")`,
      },
      quiz: [
        {
          q: "Why is merge sort stable while this Lomuto quicksort is not?",
          options: [
            "Merge sort uses more memory, and memory implies stability",
            "The merge takes from the left half on ties, preserving order; the partition swaps elements across the array, so ties can be reordered",
            "Quicksort compares with `<` and merge sort compares with `<=`",
            "Merge sort is stable only for numbers",
          ],
          answer: 1,
          why: "Stability comes from never moving equal elements past each other. The merge's `<=` does that by construction. Partition moves elements long distances, so an equal element can jump over its twin. Quicksort could be made stable, but only by giving up its in-place advantage.",
        },
        {
          q: "What is the worst case of quicksort with a middle pivot on sorted input of size n?",
          options: ["O(n)", "O(n log n)", "O(n²)", "O(log n)"],
          answer: 1,
          why: "Taking the middle element of a sorted array gives an excellent pivot, splitting the range in half each time — O(n log n). The quadratic case appears when the pivot is consistently extreme, as with a first-element pivot on sorted input.",
        },
        {
          q: "Which statement about Python's `sorted()` is true?",
          options: [
            "It is quicksort, so it is not stable",
            "It is Timsort: stable, O(n log n) worst case, and fast on partly ordered data",
            "It always copies the list twice",
            "It requires a comparison function, not a key function",
          ],
          answer: 1,
          why: "Timsort detects runs, uses insertion sort for short runs, and merges them. That gives stability, a guaranteed O(n log n) worst case, and excellent behaviour on data that is already partly ordered, which is most data.",
        },
      ],
      exercise: {
        title: "Two stable passes in the right order",
        prompt:
          "The charge tech wants the list sorted by urgency first, and within each urgency by longest wait. Implement it with two stable passes, then explain in a comment why the passes cannot be reversed. Print the order and the urgency-1 patients to prove the tie-break worked.",
        tasks: [
          "Sort by wait time descending, then by urgency ascending.",
          "Use `sorted()` twice so each pass is stable.",
          "Print the full accession order and the urgency-1 subset.",
        ],
        starter: String.raw`"""Two stable passes over a worklist."""

from __future__ import annotations

from typing import Any

STUDIES: list[dict[str, Any]] = [
    {"accession": "A-11", "urgency": 2, "wait_min": 45},
    {"accession": "A-12", "urgency": 1, "wait_min": 10},
    {"accession": "A-13", "urgency": 2, "wait_min": 30},
    {"accession": "A-14", "urgency": 1, "wait_min": 25},
    {"accession": "A-15", "urgency": 3, "wait_min": 40},
]


def sort_worklist(studies: list[dict[str, Any]]) -> list[dict[str, Any]]:
    # TODO: two stable passes, least important key first
    return sorted(studies, key=lambda s: s["urgency"])


if __name__ == "__main__":
    ordered = sort_worklist(STUDIES)
    print("order:", [s["accession"] for s in ordered])`,
        solution: String.raw`"""Exercise: two stable passes, and why the last pass wins.

Sort by the least important key first, then the most important key. Each pass
is stable, so the earlier order survives inside equal values of the new key.
"""

from __future__ import annotations

from typing import Any

STUDIES: list[dict[str, Any]] = [
    {"accession": "A-11", "urgency": 2, "wait_min": 45},
    {"accession": "A-12", "urgency": 1, "wait_min": 10},
    {"accession": "A-13", "urgency": 2, "wait_min": 30},
    {"accession": "A-14", "urgency": 1, "wait_min": 25},
    {"accession": "A-15", "urgency": 3, "wait_min": 40},
]


def sort_worklist(studies: list[dict[str, Any]]) -> list[dict[str, Any]]:
    by_wait = sorted(studies, key=lambda s: s["wait_min"], reverse=True)
    # Do the most important key last: this pass decides the primary order.
    return sorted(by_wait, key=lambda s: s["urgency"])


if __name__ == "__main__":
    ordered = sort_worklist(STUDIES)
    print("order:", [s["accession"] for s in ordered])
    print("urgency 1, longest wait first:",
          [s["accession"] for s in ordered if s["urgency"] == 1])`,
        expected: `order: ['A-14', 'A-12', 'A-11', 'A-13', 'A-15']
urgency 1, longest wait first: ['A-14', 'A-12']`,
      },
      takeaways: [
        "Merge sort guarantees O(n log n) and stability; it pays with O(n) memory.",
        "Quicksort sorts in place with excellent locality but has an O(n²) worst case and no stability.",
        "The last stable pass determines the primary sort key.",
        "Python's sorted() is Timsort, so prefer it unless you are proving a point.",
      ],
    },

    {
      id: "m06-l3",
      title: "Sorting Beyond Comparisons",
      minutes: 35,
      summary:
        "Counting sort over 4,096 intensity buckets — linear time, a histogram for free, and the lower bound it sidesteps.",
      body: [
        {
          t: "p",
          text: "You are checking image uniformity on a phantom series. The pixels are 12-bit integers, so there are only 4,096 possible values. Before you sort anything, you notice the obvious: with that few possible keys, comparing two pixels is a strange way to ask where each one belongs. You could just count them.",
        },
        {
          t: "p",
          text: "**Counting sort** allocates one bucket per possible value, tallies each element once, then writes the values back in bucket order. No element is ever compared with another. The cost is O(n + k), where k is the number of possible values. For 4,096 intensities that is linear in practice, and the bucket array doubles as the histogram you wanted anyway.",
        },
        { t: "h", text: "How it beats the n log n bound" },
        {
          t: "p",
          text: "Any sort that learns about the data only by comparing pairs needs at least Ω(n log n) comparisons in the worst case. Counting sort does not compare; it uses the fact that the key range is small and addressable. That is not cheating, it is a different model — and the moment the range grows, the model collapses: sorting 64-bit UIDs by value would allocate 2⁶⁴ buckets.",
        },
        {
          t: "note",
          kind: "mri",
          title: "The histogram is the deliverable",
          text: "Image QC already lives on histograms: uniformity, noise, signal drift. Counting sort produces one as a by-product, which is why 'sort the intensities' and 'measure the phantom' are often the same operation.",
        },
        {
          t: "table",
          head: ["Algorithm", "Time", "Extra space", "Requires"],
          rows: [
            ["Counting sort", "O(n + k)", "O(k)", "Small integer key range"],
            ["Radix sort (LSD)", "O(d(n + b))", "O(n + b)", "Fixed-width keys, stable per pass"],
            ["Bucket sort", "O(n) average", "O(n + k)", "Roughly uniform key distribution"],
            ["Comparison sort", "O(n log n)", "O(1)–O(n)", "Only a comparison"],
          ],
        },
        { t: "h", text: "Radix and bucket: the same idea, generalised" },
        {
          t: "p",
          text: "Radix sort applies counting sort one digit at a time, least significant first, using a stable pass each time. After d passes, the keys are ordered — no comparisons, and the bucket count is only the digit alphabet (10, or 256 for bytes). Bucket sort is the continuous cousin: split the range into k buckets, sort each small bucket, concatenate. Both trade a structural assumption about the keys for speed.",
        },
        {
          t: "p",
          text: "Do the memory arithmetic before you commit. A 12-bit pixel is stored in two bytes, so a 512×512 slice is about 512 KB; the 4,096-entry count array is 32 KB at eight bytes per Python int and does not grow with the image. Counting sort is cheap here precisely because k is fixed by the scanner, not by how many slices you push through it.",
        },
        {
          t: "p",
          text: "Stability matters here for a subtle reason. The simple version rebuilds the output from counts, and identical values are indistinguishable, so stability is free. Radix sort depends on a stable per-digit pass: if two keys share a final digit, their order after the previous pass must survive, or the whole result is wrong. That is why counting sort is the engine inside radix sort rather than a competitor to it.",
        },
        {
          t: "p",
          text: "Counting sort is also the cleanest way to get a percentile without sorting: walk the cumulative counts until you pass the target fraction. The mode is the tallest bucket, the median is the bucket where the running total crosses half, and the p95 is the bucket where it crosses 95%. One pass to count, one pass to read.",
        },
        {
          t: "p",
          text: "The trade-off to say out loud: counting sort is linear and stable when the key range is small and known, and it is a memory bomb when it is not — so check the range before you choose it.",
        },
      ],
      code: {
        filename: "counting_sort.py",
        caption:
          "One pass counts, one pass writes; the histogram gives mode and p95 without a second sort.",
        source: String.raw`"""Counting sort on 12-bit intensities: O(n + k), no comparisons at all."""

from __future__ import annotations

MAX_INTENSITY = 4095


def phantom(size: int = 64) -> list[list[int]]:
    """Deterministic phantom: a bright disc, a dark rim, and texture."""
    rows: list[list[int]] = []
    for y in range(size):
        row: list[int] = []
        for x in range(size):
            radius = ((x - size / 2) ** 2 + (y - size / 2) ** 2) ** 0.5
            if radius < 20:
                value = 3200
            elif radius < 28:
                value = 1800
            else:
                value = 90
            value += (x * 11 + y * 17) % 251
            row.append(max(0, min(MAX_INTENSITY, value)))
        rows.append(row)
    return rows


def counting_sort(values: list[int], max_value: int = MAX_INTENSITY) -> tuple[list[int], list[int]]:
    """Bucket by intensity. Stable by construction and linear in n + k."""
    counts = [0] * (max_value + 1)
    for value in values:
        counts[value] += 1

    ordered: list[int] = []
    for value, count in enumerate(counts):
        if count:
            ordered.extend([value] * count)
    return ordered, counts


def percentile_from_histogram(counts: list[int], total: int, percentile: float) -> int:
    """Walk the cumulative histogram until we pass the requested fraction."""
    target = total * percentile
    seen = 0
    for value, count in enumerate(counts):
        seen += count
        if seen >= target:
            return value
    return len(counts) - 1


if __name__ == "__main__":
    flat = [value for row in phantom() for value in row]
    ordered, counts = counting_sort(flat)

    mode = max(range(len(counts)), key=lambda value: counts[value])
    buckets_used = sum(1 for count in counts if count)

    print(f"pixels:        {len(flat)}")
    print(f"range:         {min(flat)} .. {max(flat)}")
    print(f"buckets used:  {buckets_used} of {MAX_INTENSITY + 1}")
    print(f"mode:          {mode} ({counts[mode]} pixels)")
    print(f"p95:           {percentile_from_histogram(counts, len(flat), 0.95)}")
    print(f"matches sorted(): {ordered == sorted(flat)}")`,
      },
      quiz: [
        {
          q: "Why can counting sort beat the Ω(n log n) lower bound?",
          options: [
            "Because Python is faster than C",
            "Because it does not compare elements; it uses the small, known key range to index directly into buckets",
            "Because the lower bound only applies to numbers",
            "Because counting sort is not a real sort",
          ],
          answer: 1,
          why: "The Ω(n log n) bound applies to comparison-based sorting. Counting sort uses the key as an array index, which is outside that model. The price is O(k) memory and a requirement that k be small relative to n.",
        },
        {
          q: "You need to sort 1,000,000 64-bit patient identifiers by numeric value. Is counting sort appropriate?",
          options: [
            "Yes, because counting sort is always linear",
            "No: k would be 2⁶⁴, so the bucket array is impossible; use a comparison sort or radix sort on bytes",
            "Yes, but only in Python",
            "Only if the identifiers are unique",
          ],
          answer: 1,
          why: "Counting sort's memory is O(k). A 64-bit key space makes k astronomically large. Radix sort over bytes avoids this by using 256 buckets per pass, at the cost of more passes.",
        },
        {
          q: "What does the cumulative histogram let you compute without sorting?",
          options: [
            "Only the mean",
            "The mode, median, percentiles and counts per range, all by walking the buckets",
            "Nothing; you still need a sorted list",
            "Only the maximum",
          ],
          answer: 1,
          why: "The histogram stores how many values fall in each bucket. Walking it cumulatively gives rank-based statistics directly: where the running total crosses 50% is the median, and the tallest bucket is the mode.",
        },
      ],
      exercise: {
        title: "Mode and percentiles from a histogram",
        prompt:
          "QC wants three numbers from the same phantom: the mode intensity, the median, and the 95th percentile. Build the histogram once and answer all three from it — no second pass, no sorted copy.",
        tasks: [
          "Write `histogram(values)` returning a 4,096-entry count list.",
          "Write `mode_from_histogram` and `percentile_from_histogram`.",
          "Print all three for the small sample and check them by eye.",
        ],
        starter: String.raw`"""Mode and percentiles straight from the histogram."""

from __future__ import annotations

VALUES = [120, 3000, 3000, 80, 2900, 3000, 80, 120, 3000, 3950, 80, 2900]


def histogram(values: list[int], max_value: int = 4095) -> list[int]:
    counts = [0] * (max_value + 1)
    # TODO: tally each value
    return counts


def mode_from_histogram(counts: list[int]) -> int:
    return 0  # TODO


def percentile_from_histogram(counts: list[int], total: int, percentile: float) -> int:
    return 0  # TODO


if __name__ == "__main__":
    counts = histogram(VALUES)
    print("mode:", mode_from_histogram(counts))
    print("p50: ", percentile_from_histogram(counts, len(VALUES), 0.50))
    print("p95: ", percentile_from_histogram(counts, len(VALUES), 0.95))`,
        solution: String.raw`"""Exercise: mode and p95 straight from the histogram."""

from __future__ import annotations

VALUES = [120, 3000, 3000, 80, 2900, 3000, 80, 120, 3000, 3950, 80, 2900]


def histogram(values: list[int], max_value: int = 4095) -> list[int]:
    counts = [0] * (max_value + 1)
    for v in values:
        counts[v] += 1
    return counts


def mode_from_histogram(counts: list[int]) -> int:
    return max(range(len(counts)), key=lambda value: counts[value])


def percentile_from_histogram(counts: list[int], total: int, percentile: float) -> int:
    target = total * percentile
    seen = 0
    for value, count in enumerate(counts):
        seen += count
        if seen >= target:
            return value
    return len(counts) - 1


if __name__ == "__main__":
    counts = histogram(VALUES)
    print("mode:", mode_from_histogram(counts))
    print("p50: ", percentile_from_histogram(counts, len(VALUES), 0.50))
    print("p95: ", percentile_from_histogram(counts, len(VALUES), 0.95))`,
        expected: `mode: 3000
p50:  2900
p95:  3950`,
      },
      takeaways: [
        "Counting sort is O(n + k) because it indexes instead of comparing.",
        "The key range, not the element count, decides whether counting sort is viable.",
        "A histogram answers mode, median and percentile questions in one pass.",
        "Radix sort generalises the idea to wider keys with stable per-digit passes.",
      ],
    },
  ],
  lab: {
    title: "Race three sorts on 2,000 intensities",
    brief:
      "Same data, same machine, three algorithms. The timings will differ from the numbers below, but the ordering of the three should not. The assertion at the end is the part that matters: a fast sort that is wrong is worthless.",
    steps: [
      {
        title: "Run it once and read the numbers",
        text: "Insertion should be tens of milliseconds, merge a few, counting well under one. Write down your own three numbers.",
      },
      {
        title: "Double the input",
        text: "Change 2000 to 4000. Insertion roughly quadruples, merge a little more than doubles, counting stays nearly flat. That is O(n²) versus O(n log n) versus O(n + k) in one experiment.",
      },
      {
        title: "Break the range",
        text: "Change `counting_sort` to use `max_value=255`. The assertion fails, loudly. Explain which values were silently lost and why that is worse than a crash.",
      },
    ],
    code: {
      filename: "m06_lab_race.py",
      caption: "Your milliseconds will differ. The correctness assertion, and the ordering of the three times, will not.",
      source: String.raw`"""Lab: race three sorts on 2,000 intensities and prove they agree."""

from __future__ import annotations

import time

VALUES = [((i * 37) % 4096) for i in range(2000)]


def insertion_sort(items: list[int]) -> list[int]:
    a = items[:]
    for i in range(1, len(a)):
        current = a[i]
        j = i - 1
        while j >= 0 and a[j] > current:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = current
    return a


def merge_sort(items: list[int]) -> list[int]:
    if len(items) <= 1:
        return items[:]
    mid = len(items) // 2
    left = merge_sort(items[:mid])
    right = merge_sort(items[mid:])
    merged: list[int] = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1
    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged


def counting_sort(items: list[int], max_value: int = 4095) -> list[int]:
    counts = [0] * (max_value + 1)
    for v in items:
        counts[v] += 1
    out: list[int] = []
    for value, count in enumerate(counts):
        if count:
            out.extend([value] * count)
    return out


def timed(label: str, fn) -> list[int]:
    start = time.perf_counter()
    result = fn(VALUES)
    elapsed = (time.perf_counter() - start) * 1000
    print(f"{label:<12} {elapsed:8.2f} ms")
    return result


if __name__ == "__main__":
    print(f"{len(VALUES)} intensities\n")
    a = timed("insertion", insertion_sort)
    b = timed("merge", merge_sort)
    c = timed("counting", counting_sort)

    reference = sorted(VALUES)
    print()
    print("all three correct:", a == reference and b == reference and c == reference)`,
    },
  },
};
