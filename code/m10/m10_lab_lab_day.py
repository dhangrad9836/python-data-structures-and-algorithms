"""Lab: book a day of add-on requests on one scanner, then two."""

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
DAY_MINUTES = 180


def book_all(requests: list[Request]) -> list[Request]:
    chosen: list[Request] = []
    last_end = 0
    for req in sorted(requests, key=lambda r: r.end):
        if req.start >= last_end:
            chosen.append(req)
            last_end = req.end
    return chosen


if __name__ == "__main__":
    booked = book_all(REQUESTS)
    print("one scanner")
    for req in booked:
        print(f"  {req.start:>3}-{req.end:<3}  {req.patient}  {req.protocol}")
    used = sum(r.end - r.start for r in booked)
    print(f"  {len(booked)} exams, {used}/{DAY_MINUTES} minutes")
    print()
    print("now add a second room and report utilisation per room")
