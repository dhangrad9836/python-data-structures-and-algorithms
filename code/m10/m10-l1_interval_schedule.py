"""Book the maximum number of non-overlapping exams on one scanner."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Request:
    patient: str
    start: int          # minutes after 07:00
    end: int
    protocol: str


REQUESTS = [
    Request("MR-1042", 0, 45, "MR brain w/o"),
    Request("MR-1043", 30, 60, "MR lumbar spine"),
    Request("MR-1044", 50, 80, "MR knee w/o"),
    Request("MR-1045", 60, 150, "MR liver with contrast"),
    Request("MR-1046", 90, 120, "MR wrist w/o"),
    Request("MR-1047", 120, 150, "MR shoulder arthrogram"),
    Request("MR-1048", 150, 180, "MR brain w/ + w/o"),
]


def clock(minutes: int) -> str:
    """Minutes after 07:00 as a wall-clock time."""
    total = 7 * 60 + minutes
    return f"{total // 60:02d}:{total % 60:02d}"


def book_all(requests: list[Request]) -> list[Request]:
    """Earliest finish first: the provably optimal greedy rule."""
    chosen: list[Request] = []
    last_end = 0
    for req in sorted(requests, key=lambda r: r.end):
        if req.start >= last_end:        # compatible with the last booking
            chosen.append(req)
            last_end = req.end
    return chosen


def greedy_batches(slices: int, sizes: list[int]) -> list[int]:
    """Fewest jobs if you always take the biggest batch that fits."""
    jobs: list[int] = []
    remaining = slices
    for size in sorted(sizes, reverse=True):
        while remaining >= size:
            jobs.append(size)
            remaining -= size
    return jobs


if __name__ == "__main__":
    print("requests sorted by finish time")
    for req in sorted(REQUESTS, key=lambda r: r.end):
        print(f"  {req.patient}  {clock(req.start)}-{clock(req.end)}  {req.protocol}")

    booked = book_all(REQUESTS)
    print()
    print("booked on one scanner")
    for req in booked:
        print(f"  {clock(req.start)}-{clock(req.end)}  {req.patient}  {req.protocol}")
    used = sum(r.end - r.start for r in booked)
    print(f"  {len(booked)} exams, {used} of 180 minutes")

    print()
    print("greedy batching, 6 slices with jobs of 4, 3 or 1")
    print("  greedy:", greedy_batches(6, [4, 3, 1]), "= 3 jobs")
    print("  optimal: [3, 3] = 2 jobs")
