"""Lab: build a study index and answer five queries."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date


@dataclass(frozen=True)
class Study:
    accession: str
    patient_id: str
    study_date: date
    modality: str
    protocol: str
    impression: str


STUDIES = [
    Study("ACC-4001", "MRN-10001", date(2024, 2, 4), "MR", "MR Brain w/o", "Normal."),
    Study("ACC-4002", "MRN-10001", date(2025, 6, 19), "MR", "MR Brain w/", "Stable."),
    Study("ACC-4003", "MRN-10002", date(2025, 3, 8), "CT", "CT Chest", "Clear."),
    Study("ACC-4004", "MRN-10003", date(2025, 8, 22), "MR", "MR Knee", "Effusion."),
    Study("ACC-4005", "MRN-10002", date(2025, 11, 1), "CT", "CT Head", "Unchanged."),
]


class StudyIndex:
    def __init__(self, studies: list[Study]) -> None:
        self.studies = studies
        self.by_key: dict[tuple[str, str], Study] = {}
        self.by_patient: dict[str, list[Study]] = {}
        # TODO: build both indexes in one pass, then sort each patient list

    def get(self, patient_id: str, accession: str) -> Study:
        raise NotImplementedError

    def priors(self, patient_id: str) -> list[Study]:
        raise NotImplementedError

    def modality_counts(self) -> dict[str, int]:
        raise NotImplementedError


def main() -> None:
    index = StudyIndex(STUDIES)
    print(index.get("MRN-10001", "ACC-4002"))
    print([s.accession for s in index.priors("MRN-10001")])
    print(index.modality_counts())


if __name__ == "__main__":
    main()
