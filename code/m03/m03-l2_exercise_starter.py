"""Top-k protocols without sorting the whole table."""

from __future__ import annotations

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
    # TODO: select the k largest counts without sorting the whole dict
    return []


if __name__ == "__main__":
    print(top_protocols(WORKLIST, 3))
