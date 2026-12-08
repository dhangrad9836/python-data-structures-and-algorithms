"""Lab: one hour of a single-scanner worklist."""

from __future__ import annotations

from collections import deque

# (arrival minute, protocol, duration in minutes)
ARRIVALS = [
    (0, "MR Brain w/o", 25),
    (5, "CT Chest", 15),
    (10, "MR Lumbar", 30),
    (12, "CT Head", 10),
    (30, "MR Knee", 20),
]


def simulate() -> None:
    waiting: deque[tuple[int, str, int]] = deque()
    completed: list[tuple[str, int, int]] = []   # protocol, start, wait
    scanner_free_at = 0
    pending = sorted(ARRIVALS)

    for minute in range(0, 61):
        while pending and pending[0][0] <= minute:
            waiting.append(pending.pop(0))

        # TODO: if scanner_free_at <= minute and waiting is non-empty:
        #   arrival, protocol, duration = waiting.popleft()
        #   completed.append((protocol, minute, minute - arrival))
        #   scanner_free_at = minute + duration
        pass

    waits = [wait for _protocol, _start, wait in completed]
    print("completed:", len(completed))
    print("average wait:", round(sum(waits) / len(waits), 1) if waits else 0)


if __name__ == "__main__":
    simulate()
