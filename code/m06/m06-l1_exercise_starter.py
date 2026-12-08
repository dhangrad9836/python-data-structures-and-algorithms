"""Stable insertion sort on a worklist."""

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
    print("accessions:", [s["accession"] for s in ordered])
