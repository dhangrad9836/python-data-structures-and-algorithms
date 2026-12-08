"""Synthetic studies and a pipe-delimited serialiser.

Real DICOM is binary with nested sequences. This course keeps the metadata that
matters in a flat format so the indexing algorithms stay visible.
"""

from __future__ import annotations

import random
from dataclasses import dataclass
from datetime import date, timedelta

FIELDS = ("study_uid", "patient_id", "modality", "protocol", "study_date", "series", "report")

PROTOCOLS: list[tuple[str, str, int, str]] = [
    (
        "MR Brain w/o contrast",
        "MR",
        5,
        "Axial T1 T2 FLAIR and DWI. No acute infarct. Mild small vessel ischaemic change.",
    ),
    (
        "MR Lumbar Spine",
        "MR",
        4,
        "Sagittal T1 and T2. Disc bulge at L4-L5 contacting the traversing nerve root.",
    ),
    (
        "MR Knee",
        "MR",
        3,
        "Coronal and sagittal PD fat-sat. Suspected tear of the posterior horn of the medial meniscus.",
    ),
    (
        "CT Head",
        "CT",
        2,
        "Non-contrast CT. No haemorrhage. Chronic lacunar infarct in the left basal ganglia.",
    ),
    (
        "CT Chest",
        "CT",
        3,
        "Pulmonary embolism protocol. No filling defect in the main pulmonary arteries.",
    ),
    (
        "MR Abdomen",
        "MR",
        6,
        "Liver and biliary tree. Simple cyst in segment six. No biliary dilatation.",
    ),
]


@dataclass(frozen=True)
class Study:
    study_uid: str
    patient_id: str
    modality: str
    protocol: str
    study_date: str
    series: int
    report: str


def generate_studies(count: int = 2000, patients: int = 320, seed: int = 2024) -> list[Study]:
    """Deterministic synthetic worklist spanning roughly thirteen months."""
    rng = random.Random(seed)
    start = date(2024, 1, 1)
    studies: list[Study] = []
    for n in range(count):
        protocol, modality, series, report = PROTOCOLS[rng.randrange(len(PROTOCOLS))]
        studies.append(
            Study(
                study_uid=f"1.2.826.0.1.3680043.10.214.{n:06d}",
                patient_id=f"P{rng.randrange(patients):04d}",
                modality=modality,
                protocol=protocol,
                study_date=(start + timedelta(days=rng.randrange(400))).isoformat(),
                series=series,
                report=report,
            )
        )
    return studies


def to_line(study: Study) -> str:
    """Serialise one study. Reports contain no pipes, so splitting is safe."""
    return "|".join(
        [
            study.study_uid,
            study.patient_id,
            study.modality,
            study.protocol,
            study.study_date,
            str(study.series),
            study.report,
        ]
    )


def from_line(line: str) -> Study:
    parts = line.split("|")
    if len(parts) != len(FIELDS):
        raise ValueError(f"expected {len(FIELDS)} fields, got {len(parts)}")
    uid, patient, modality, protocol, study_date, series, report = parts
    return Study(uid, patient, modality, protocol, study_date, int(series), report)
