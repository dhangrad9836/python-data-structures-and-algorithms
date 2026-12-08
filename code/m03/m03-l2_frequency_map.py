"""Counting, de-duplicating and pairing over a synthetic worklist.

Run: python frequency_map.py
"""

from __future__ import annotations

from collections import Counter

WORKLIST: list[dict[str, object]] = [
    {"accession": "ACC-2001", "modality": "MR", "protocol": "MR Brain w/o", "contrast_ml": 0, "sop": "1.2.840.10008.5.1.4.1.1.4.1"},
    {"accession": "ACC-2002", "modality": "CT", "protocol": "CT Chest", "contrast_ml": 80, "sop": "1.2.840.10008.5.1.4.1.1.2.1"},
    {"accession": "ACC-2003", "modality": "MR", "protocol": "MR Lumbar", "contrast_ml": 0, "sop": "1.2.840.10008.5.1.4.1.1.4.2"},
    {"accession": "ACC-2004", "modality": "MR", "protocol": "MR Brain w/", "contrast_ml": 15, "sop": "1.2.840.10008.5.1.4.1.1.4.3"},
    {"accession": "ACC-2005", "modality": "US", "protocol": "US Abdomen", "contrast_ml": 0, "sop": "1.2.840.10008.5.1.4.1.1.6.1"},
    {"accession": "ACC-2006", "modality": "MR", "protocol": "MR Knee", "contrast_ml": 0, "sop": "1.2.840.10008.5.1.4.1.1.4.4"},
    {"accession": "ACC-2007", "modality": "CT", "protocol": "CT Head", "contrast_ml": 0, "sop": "1.2.840.10008.5.1.4.1.1.2.2"},
    {"accession": "ACC-2008", "modality": "MR", "protocol": "MR Brain w/", "contrast_ml": 15, "sop": "1.2.840.10008.5.1.4.1.1.4.1"},
    {"accession": "ACC-2009", "modality": "MR", "protocol": "MR Prostate w/", "contrast_ml": 20, "sop": "1.2.840.10008.5.1.4.1.1.4.5"},
    {"accession": "ACC-2010", "modality": "CT", "protocol": "CT Chest", "contrast_ml": 60, "sop": "1.2.840.10008.5.1.4.1.1.2.3"},
    {"accession": "ACC-2011", "modality": "MR", "protocol": "MR Brain w/o", "contrast_ml": 0, "sop": "1.2.840.10008.5.1.4.1.1.4.6"},
    {"accession": "ACC-2012", "modality": "MR", "protocol": "MR Lumbar", "contrast_ml": 0, "sop": "1.2.840.10008.5.1.4.1.1.4.7"},
    {"accession": "ACC-2013", "modality": "XR", "protocol": "XR Chest", "contrast_ml": 0, "sop": "1.2.840.10008.5.1.4.1.1.1.1"},
]


def count_by(studies: list[dict[str, object]], field: str) -> Counter[str]:
    """One pass, one dict, O(n) time and O(k) space for k distinct values."""
    counts: Counter[str] = Counter()
    for study in studies:
        counts[str(study[field])] += 1
    return counts


def duplicate_sops(studies: list[dict[str, object]]) -> list[str]:
    """Return SOP Instance UIDs seen more than once."""
    seen: set[str] = set()
    repeated: list[str] = []
    for study in studies:
        uid = str(study["sop"])
        if uid in seen and uid not in repeated:
            repeated.append(uid)
        seen.add(uid)
    return repeated


def group_by_protocol(studies: list[dict[str, object]]) -> dict[str, list[str]]:
    groups: dict[str, list[str]] = {}
    for study in studies:
        groups.setdefault(str(study["protocol"]), []).append(str(study["accession"]))
    return groups


def pairs_for_vial(studies: list[dict[str, object]], target: int) -> list[tuple[str, str]]:
    """Two-sum: volumes that share a vial, in one pass."""
    seen: dict[int, list[str]] = {}
    pairs: list[tuple[str, str]] = []
    for study in studies:
        volume = int(study["contrast_ml"])
        if volume <= 0:
            continue
        need = target - volume
        for accession in seen.get(need, []):
            pairs.append((accession, str(study["accession"])))
        seen.setdefault(volume, []).append(str(study["accession"]))
    return pairs


def main() -> None:
    print("modalities:", dict(count_by(WORKLIST, "modality")))
    print("busiest:", count_by(WORKLIST, "modality").most_common(1)[0])
    print("duplicate SOPs:", duplicate_sops(WORKLIST))

    print()
    for protocol, accessions in group_by_protocol(WORKLIST).items():
        print(f"{protocol:18} {len(accessions)}  {', '.join(accessions)}")

    print()
    print("vial pairs for 30 mL:", pairs_for_vial(WORKLIST, 30))


if __name__ == "__main__":
    main()
