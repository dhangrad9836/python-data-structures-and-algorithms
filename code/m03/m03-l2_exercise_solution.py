"""Top-k protocols with a bounded heap: O(n + k log n) time, O(k) space."""

from __future__ import annotations

import heapq
from collections import Counter

WORKLIST = [
    {"accession": "ACC-2001", "protocol": "MR Brain w/o"},
    {"accession": "ACC-2002", "protocol": "CT Chest"},
    {"accession": "ACC-2003", "protocol": "MR Lumbar"},
    {"accession": "ACC-2004", "protocol": "MR Brain w/"},
    {"accession": "ACC-2005", "protocol": "US Abdomen"},
    {"accession": "ACC-2006", "protocol": "MR Knee"},
    {"accession": "ACC-2007", "protocol": "CT Head"},
    {"accession": "ACC-2008", "protocol": "MR Brain w/"},
    {"accession": "ACC-2009", "protocol": "MR Prostate w/"},
    {"accession": "ACC-2010", "protocol": "CT Chest"},
    {"accession": "ACC-2011", "protocol": "MR Brain w/o"},
    {"accession": "ACC-2012", "protocol": "MR Lumbar"},
]


def top_protocols(studies: list[dict[str, str]], k: int) -> list[tuple[str, int]]:
    counts = Counter(study["protocol"] for study in studies)
    # nlargest keeps a heap of size k: O(m log k) for m distinct protocols.
    # Ties break on the protocol name so the output is deterministic.
    return heapq.nlargest(k, counts.items(), key=lambda item: (item[1], item[0]))


def main() -> None:
    for rank, (protocol, count) in enumerate(top_protocols(WORKLIST, 3), start=1):
        print(f"{rank}. {protocol}: {count}")


if __name__ == "__main__":
    main()
