"""Extend the patient index with a timeline and a cached report lookup."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from functools import lru_cache


@dataclass(frozen=True)
class Study:
    accession: str
    patient_id: str
    study_date: date
    protocol: str
    impression: str


STUDIES = [
    Study("ACC-3001", "MRN-88421", date(2024, 3, 11), "MR Brain w/o", "No acute infarct."),
    Study("ACC-3002", "MRN-88421", date(2025, 1, 6), "MR Brain w/", "Stable white matter foci."),
    Study("ACC-3003", "MRN-88421", date(2025, 11, 2), "MR Brain w/o", "Mild atrophy for age."),
    Study("ACC-3004", "MRN-51207", date(2025, 4, 18), "CT Chest", "No pulmonary embolism."),
]


class PatientIndex:
    def __init__(self, studies: list[Study]) -> None:
        self.by_patient: dict[str, list[Study]] = {}
        for study in studies:
            self.by_patient.setdefault(study.patient_id, []).append(study)
        for bucket in self.by_patient.values():
            bucket.sort(key=lambda s: s.study_date)

    def timeline(self, patient_id: str) -> list[tuple[date, str]]:
        raise NotImplementedError("return (study_date, protocol) for this patient")

    def report(self, accession: str) -> str:
        raise NotImplementedError("return the cached impression for this accession")


if __name__ == "__main__":
    index = PatientIndex(STUDIES)
    print("index built:", len(index.by_patient), "patients")
    print(index.timeline("MRN-88421"))
