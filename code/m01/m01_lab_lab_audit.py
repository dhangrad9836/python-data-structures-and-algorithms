"""Module 1 lab: audit a real worklist helper and make it cheaper.

The function below was written under pressure at 03:00. It is correct.
Audit it, count its steps as a function of `studies` and `series_per_study`,
then rewrite it so the repeated work disappears.

Run: python lab_audit.py
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass
class Series:
    series_uid: str
    protocol: str
    slices: int


@dataclass
class Study:
    study_uid: str
    accession: str
    series: list[Series]


def protocols_for_study_slow(studies: list[Study]) -> list[str]:
    """Collect every protocol name used across a list of studies.

    Cost: for each study, walk every series, then walk the growing result
    list to avoid duplicates. That last walk is the hidden quadratic.
    """
    protocols: list[str] = []
    for study in studies:
        for series in study.series:
            if series.protocol not in protocols:
                protocols.append(series.protocol)
    return protocols


def protocols_for_study_fast(studies: list[Study]) -> list[str]:
    """Same answer, one pass, with a set for membership and a list for order."""
    seen: set[str] = set()
    ordered: list[str] = []
    for study in studies:
        for series in study.series:
            if series.protocol not in seen:
                seen.add(series.protocol)
                ordered.append(series.protocol)
    return ordered


def build_worklist(study_count: int = 200, series_per_study: int = 6) -> list[Study]:
    protocols = ["AX T2", "AX T1", "SAG T2", "DWI", "POST CONTRAST", "MRA"]
    studies: list[Study] = []
    for s in range(study_count):
        series = [
            Series(
                series_uid=f"1.2.{s}.{i}",
                protocol=protocols[i % len(protocols)],
                slices=20 + i,
            )
            for i in range(series_per_study)
        ]
        studies.append(Study(study_uid=f"1.3.{s}", accession=f"ACC{s:04d}", series=series))
    return studies


if __name__ == "__main__":
    worklist = build_worklist()
    slow = protocols_for_study_slow(worklist)
    fast = protocols_for_study_fast(worklist)

    print("studies:", len(worklist))
    print("protocols found:", len(slow))
    print("both versions agree:", slow == fast)
    print("slow version re-scans the result list on every series.")
