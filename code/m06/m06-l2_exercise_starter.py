"""Two stable passes over a worklist."""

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
    print("order:", [s["accession"] for s in ordered])
