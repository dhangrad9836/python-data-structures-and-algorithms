"""cost_audit.py  -  the same question asked two ways, with the steps counted.

A night-shift script has to answer: "has this StudyInstanceUID already been
queued?" One implementation compares every study with every other study.
The other remembers what it has seen.

Run: python cost_audit.py
"""

from __future__ import annotations

UID_COUNT = 2_000
UNIQUE_IDS = 1_200


def build_uids() -> list[str]:
    """Synthetic UIDs, deterministic, with 800 repeats near the end."""
    return [f"1.2.840.113619.2.55.3.{i % UNIQUE_IDS}" for i in range(UID_COUNT)]


def find_duplicates_pairs(uids: list[str]) -> tuple[int, int]:
    """Compare every pair. Returns (duplicate hits, comparisons)."""
    hits = 0
    comparisons = 0
    for i in range(len(uids)):
        for j in range(i + 1, len(uids)):
            comparisons += 1
            if uids[i] == uids[j]:
                hits += 1
    return hits, comparisons


def find_duplicates_set(uids: list[str]) -> tuple[int, int]:
    """Remember what has been seen. Returns (duplicate hits, checks)."""
    seen: set[str] = set()
    hits = 0
    checks = 0
    for uid in uids:
        checks += 1
        if uid in seen:
            hits += 1
        else:
            seen.add(uid)
    return hits, checks


def main() -> None:
    uids = build_uids()

    pair_hits, comparisons = find_duplicates_pairs(uids)
    set_hits, checks = find_duplicates_set(uids)

    print(f"{len(uids):,} UIDs, {UNIQUE_IDS:,} distinct values\n")
    print(f"pairwise scan : {pair_hits:,} hits | {comparisons:,} comparisons")
    print(f"set scan      : {set_hits:,} hits | {checks:,} membership checks")
    print(f"ratio         : {comparisons / checks:,.1f}x fewer steps")
    print("\nAt 5,000 UIDs the pairwise scan needs 12,497,500 comparisons.")
    print("The set needs 5,000. That is the whole lesson.")


if __name__ == "__main__":
    main()
