"""Starter: assign requests to rooms with a heap of end times."""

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


def assign_rooms(requests):
    """Return (assignments, room_count). assignments is a list of (request, room)."""
    busy = []          # heap of (end_time, room)
    assigned = []
    rooms = 0
    # Build the heap logic here.
    return assigned, rooms


if __name__ == "__main__":
    assigned, rooms = assign_rooms(REQUESTS)
    print("rooms needed:", rooms)
    for req, room in assigned:
        print(f"  room {room}: {req.patient} {req.start}-{req.end}")
