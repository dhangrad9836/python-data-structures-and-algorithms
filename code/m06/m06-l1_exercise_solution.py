"""Exercise: stability by hand.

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
          [s["accession"] for s in ordered if s["urgency"] == 2] == ["A-01", "A-03", "A-05"])
