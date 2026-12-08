"""A patient -> studies index with composite keys and a small cache.

Run: python patient_index.py
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from functools import lru_cache


@dataclass(frozen=True)
class Study:
    accession: str
    patient_id: str
    study_date: date
    modality: str
    protocol: str
    series: int
    impression: str


STUDIES: list[Study] = [
    Study("ACC-3001", "MRN-88421", date(2024, 3, 11), "MR", "MR Brain w/o", 5, "No acute infarct."),
    Study("ACC-3002", "MRN-88421", date(2025, 1, 6), "MR", "MR Brain w/", 7, "Stable white matter foci."),
    Study("ACC-3003", "MRN-88421", date(2025, 11, 2), "MR", "MR Brain w/o", 6, "Mild atrophy for age."),
    Study("ACC-3004", "MRN-51207", date(2025, 4, 18), "CT", "CT Chest", 3, "No pulmonary embolism."),
    Study("ACC-3005", "MRN-51207", date(2025, 9, 30), "CT", "CT Chest", 3, "Nodule unchanged."),
    Study("ACC-3006", "MRN-73009", date(2025, 6, 2), "MR", "MR Lumbar", 4, "L4-L5 disc bulge."),
    Study("ACC-3007", "MRN-73009", date(2025, 10, 14), "MR", "MR Lumbar", 4, "Unchanged."),
    Study("ACC-3008", "MRN-73009", date(2025, 12, 1), "MR", "MR Knee", 3, "Small effusion."),
]


class PatientIndex:
    """Two hash indexes over the same records."""

    def __init__(self, studies: list[Study]) -> None:
        self.by_patient: dict[str, list[Study]] = {}
        self.by_key: dict[tuple[str, str], Study] = {}
        for study in studies:
            self.by_patient.setdefault(study.patient_id, []).append(study)
            self.by_key[(study.patient_id, study.accession)] = study
        for bucket in self.by_patient.values():
            bucket.sort(key=lambda s: s.study_date)

    def get(self, patient_id: str, accession: str) -> Study:
        return self.by_key[(patient_id, accession)]

    def priors(self, patient_id: str, before: date | None = None) -> list[Study]:
        studies = self.by_patient.get(patient_id, [])
        if before is None:
            return list(studies)
        return [s for s in studies if s.study_date < before]

    @lru_cache(maxsize=8)
    def latest_impression(self, patient_id: str) -> str:
        # Pure with respect to the index built above, so caching is safe.
        studies = self.by_patient.get(patient_id)
        if not studies:
            return "no studies on file"
        return studies[-1].impression


def main() -> None:
    index = PatientIndex(STUDIES)
    print("patients:", len(index.by_patient), "records:", len(index.by_key))

    study = index.get("MRN-88421", "ACC-3002")
    print("lookup:", study.accession, study.study_date, study.protocol)

    print("priors before 2025-06-01:")
    for prior in index.priors("MRN-88421", before=date(2025, 6, 1)):
        print(f"  {prior.study_date}  {prior.accession}  {prior.impression}")

    print("latest:", index.latest_impression("MRN-73009"))
    print("latest:", index.latest_impression("MRN-73009"))
    print("cache:", index.latest_impression.cache_info())


if __name__ == "__main__":
    main()
