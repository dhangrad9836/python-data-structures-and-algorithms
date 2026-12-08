"""Run one deterministic six-hour shift and report what happened."""

from __future__ import annotations

import random

from models import Study, Urgency
from routing import DEPARTMENTS, bfs_path, fastest_path
from scheduler import BinaryHeap, HeapqQueue, simulate, summarise

PROTOCOLS: list[tuple[str, int]] = [
    ("MR Brain w/o contrast", 25),
    ("MR Lumbar Spine", 30),
    ("MR Knee", 20),
    ("MR Abdomen", 35),
    ("MR Shoulder", 22),
    ("MR Pelvis", 32),
]

# A weighted pool: most work is routine, but STAT cases do arrive.
URGENCY_POOL = [Urgency.STAT] * 2 + [Urgency.URGENT] * 5 + [Urgency.ROUTINE] * 13


def build_shift(rng: random.Random, count: int = 18) -> list[Study]:
    """Eighteen studies arriving over roughly six hours."""
    studies: list[Study] = []
    minute = 0
    for n in range(count):
        minute += rng.randint(6, 22)
        protocol, duration = PROTOCOLS[rng.randrange(len(PROTOCOLS))]
        urgency = URGENCY_POOL[rng.randrange(len(URGENCY_POOL))]
        studies.append(
            Study(
                study_uid=f"1.2.826.0.1.3680043.10.214.{n:04d}",
                patient_id=f"P{n:04d}",
                protocol=protocol,
                urgency=urgency,
                arrival_min=minute,
                duration_min=duration,
            )
        )
    return studies


def print_timeline(scans: list) -> None:
    print(f"{'start':>5}  {'end':>4}  {'scanner':<7} {'urgency':<8} {'wait':>4}  protocol")
    print("-" * 68)
    for scan in sorted(scans, key=lambda s: (s.start_min, s.scanner)):
        print(
            f"{scan.start_min:>5}  {scan.end_min:>4}  {scan.scanner:<7} "
            f"{scan.study.urgency.name:<8} {scan.wait_min:>4}  {scan.study.protocol}"
        )


def main() -> None:
    print("STUDY WORKFLOW SIMULATOR - one shift, two scanners")
    print("Rules: STAT < URGENT < ROUTINE, then first-come-first-served.\n")

    studies = build_shift(random.Random(214))
    scanners = ["MR-1", "MR-2"]
    heap_scans = simulate(studies, scanners, BinaryHeap)
    std_scans = simulate(studies, scanners, HeapqQueue)

    key = lambda s: (s.study.study_uid, s.scanner, s.start_min, s.end_min)
    agree = [key(s) for s in heap_scans] == [key(s) for s in std_scans]

    print_timeline(heap_scans)

    horizon = max(scan.end_min for scan in heap_scans)
    stats = summarise(heap_scans, scanners, horizon)

    print(f"\nFrom-scratch heap and heapq agree: {agree}")
    print("\nShift statistics")
    print(f"  studies scanned          {stats['count']}")
    print(f"  shift length             {horizon} min")
    print(f"  mean wait                {stats['mean_wait']:.1f} min")
    print(f"  max wait                 {stats['max_wait']} min")
    print(f"  mean turnaround          {stats['mean_turnaround']:.1f} min")
    for name in scanners:
        print(f"  {name} utilisation         {stats['utilisation'][name]:.1f}%")
    print(f"  STAT breaches (>10 min)  {stats['stat_breaches']}")
    readable = ", ".join(
        f"{name} {value:.1f} min"
        for name, value in stats["mean_wait_by_urgency"].items()
    )
    print(f"  mean wait by urgency     {readable}")

    print("\nTransport")
    hops = bfs_path(DEPARTMENTS, "ED", "PACS") or []
    path, minutes = fastest_path(DEPARTMENTS, "ED", "PACS")
    moves = len(hops) - 1
    print(f"  fewest corridors  {' -> '.join(hops)}  ({moves} move{'s' if moves != 1 else ''})")
    print(f"  fastest route     {' -> '.join(path)}  ({minutes} min)")


if __name__ == "__main__":
    main()
