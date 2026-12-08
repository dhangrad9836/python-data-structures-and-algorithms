"""Domain objects for the study workflow simulator.

A study arrives, waits, is scanned, and is reported. Keeping those as small
dataclasses means the scheduler never has to know about dictionaries.
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum


class Urgency(IntEnum):
    """Lower value means the patient is seen sooner."""

    STAT = 0
    URGENT = 1
    ROUTINE = 2


@dataclass(frozen=True)
class Study:
    """One request for scanner time."""

    study_uid: str
    patient_id: str
    protocol: str
    urgency: Urgency
    arrival_min: int
    duration_min: int

    @property
    def priority(self) -> tuple[int, int, str]:
        """Triage key: urgency, then first-come-first-served.

        The UID is the final tie-breaker. Without it two studies with the same
        urgency and arrival would compare through dataclass field order, which
        is stable but accidental. Being explicit is cheaper than debugging.
        """
        return (int(self.urgency), self.arrival_min, self.study_uid)


@dataclass
class Scanner:
    """A single magnet and the time it becomes free."""

    name: str
    free_at: int = 0
    busy_min: int = 0

    def is_idle(self, now: int) -> bool:
        return self.free_at <= now


@dataclass
class Scan:
    """A completed study, with the numbers the report needs."""

    study: Study
    scanner: str
    start_min: int
    end_min: int

    @property
    def wait_min(self) -> int:
        return self.start_min - self.study.arrival_min

    @property
    def turnaround_min(self) -> int:
        return self.end_min - self.study.arrival_min
