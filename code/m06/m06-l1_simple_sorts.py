"""Three O(n^2) sorts, instrumented, on a real-looking worklist.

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
    print("  insertion wins because it stops as soon as the order is right")
