"""Assign requests to rooms with a heap of end times."""

import heapq
from dataclasses import dataclass


@dataclass(frozen=True)
class Request:
    patient: str
    start: int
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


def assign_rooms(requests: list[Request]) -> tuple[list[tuple[Request, int]], int]:
    """Reuse the room that frees up first; open a new one only if none is free."""
    busy: list[tuple[int, int]] = []      # (end_time, room)
    assigned: list[tuple[Request, int]] = []
    next_room = 0

    for req in sorted(requests, key=lambda r: r.start):
        if busy and busy[0][0] <= req.start:
            _, room = heapq.heappop(busy)   # this room is free again
        else:
            room = next_room
            next_room += 1
        heapq.heappush(busy, (req.end, room))
        assigned.append((req, room))

    return assigned, next_room


if __name__ == "__main__":
    assigned, rooms = assign_rooms(REQUESTS)
    print("rooms needed:", rooms)
    for room in range(rooms):
        exams = [req for req, r in assigned if r == room]
        minutes = sum(req.end - req.start for req in exams)
        print(f"  room {room}: {len(exams)} exams, {minutes} minutes")
        for req in exams:
            print(f"     {req.patient}  {req.start:>3}-{req.end:<3}  {req.protocol}")
