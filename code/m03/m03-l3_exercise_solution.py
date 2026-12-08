"""Timeline plus a cached report lookup, keyed correctly."""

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
        self.by_accession: dict[str, Study] = {}
        for study in studies:
            self.by_patient.setdefault(study.patient_id, []).append(study)
            # Accessions are unique across this dataset. In a real archive
            # they are only unique per issuer, so the safe key would be
            # (issuer, accession); here one accession is enough.
            self.by_accession[study.accession] = study
        for bucket in self.by_patient.values():
            bucket.sort(key=lambda s: s.study_date)

    def timeline(self, patient_id: str) -> list[tuple[date, str]]:
        return [(s.study_date, s.protocol) for s in self.by_patient.get(patient_id, [])]

    @lru_cache(maxsize=16)
    def report(self, accession: str) -> str:
        return self.by_accession[accession].impression


def main() -> None:
    index = PatientIndex(STUDIES)
    for day, protocol in index.timeline("MRN-88421"):
        print(day, protocol)

    print(index.report("ACC-3002"))
    print(index.report("ACC-3003"))
    print(index.report("ACC-3002"))   # cache hit
    print(index.report.cache_info())


if __name__ == "__main__":
    main()
