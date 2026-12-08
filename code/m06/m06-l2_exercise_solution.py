"""Exercise: two stable passes, and why the last pass wins.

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
          [s["accession"] for s in ordered if s["urgency"] == 1])
