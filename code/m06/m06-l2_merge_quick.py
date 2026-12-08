"""Merge sort and quicksort, implemented, compared, and checked."""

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
    print("merge kept arrival order; quicksort was free to reorder the tie.")
