"""Exercise starter: find the first repeated exam without comparing every pair.

Run: python exercise_starter.py
"""

from __future__ import annotations

Exam = tuple[str, str]


def first_repeat_slow(exams: list[Exam]) -> Exam | None:
    """Compare every pair of exams. Already correct, already quadratic."""
    for i in range(len(exams)):
        for j in range(i + 1, len(exams)):
            if exams[i] == exams[j]:
                return exams[i]
    return None


def first_repeat_fast(exams: list[Exam]) -> Exam | None:
    """One pass: remember each exam you have already seen."""
    # TODO: use a set of seen exams and return the first one that is already there
    return None


exams: list[Exam] = [
    ("MR-1041", "2026-02-03"),
    ("MR-1042", "2026-02-03"),
    ("MR-1043", "2026-02-04"),
    ("MR-1041", "2026-02-03"),
]

print("slow scan finds:", first_repeat_slow(exams))
print("fast scan finds:", first_repeat_fast(exams))
