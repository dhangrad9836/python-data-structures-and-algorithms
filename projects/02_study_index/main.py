"""Build the index and answer five realistic worklist queries."""

from __future__ import annotations

from dicomlite import Study, from_line, generate_studies, to_line
from index import StudyIndex

LOW, HIGH = "2024-03-01", "2024-03-31"


def build_index(studies: list[Study]) -> StudyIndex:
    index = StudyIndex()
    for study in studies:
        index.add(study)
    index.finish()
    return index


def main() -> None:
    print("STUDY INDEX - synthetic worklist search")
    print("=" * 60)

    studies = generate_studies()
    lines = "\n".join(to_line(study) for study in studies)
    parsed = [from_line(line) for line in lines.splitlines()]
    assert parsed == studies, "serialise/parse round trip lost data"

    index = build_index(studies)
    protocols = sorted({study.protocol for study in studies})

    print(f"studies            {len(studies):,}")
    print(f"lines round-tripped {len(parsed):,}  (verified equal)")
    print(f"patients           {len(index.by_patient):,}")
    print(f"protocols          {len(protocols)}")
    print(f"report terms       {index.term_count:,}")
    print(f"BST nodes          {index.by_date.nodes_created:,}")

    patient, count = index.busiest_patients(1)[0]
    studies_for_patient = index.patient_studies(patient)
    print(f"\nQ1  every study for the busiest patient ({patient}, {count} studies)")
    for study in studies_for_patient[:3]:
        print(f"    {study.study_date}  {study.modality}  {study.protocol}")

    uid = studies[0].study_uid
    found = index.by_uid[uid]
    print(f"\nQ2  UID lookup {uid}")
    print(f"    {found.patient_id}  {found.study_date}  {found.protocol}")

    bst_hits = index.by_date.range_query(LOW, HIGH)
    bisect_hits = index.date_range_bisect(LOW, HIGH)
    brute_hits = index.date_range_brute(LOW, HIGH)
    assert bst_hits == bisect_hits == brute_hits, "range queries disagree"
    print(f"\nQ3  studies in {LOW} .. {HIGH}")
    print(f"    {len(bst_hits):,} studies  (BST == bisect == brute force)")
    print(f"    BST nodes visited: {index.by_date.nodes_visited:,}")

    hits = index.search("infarct basal")
    print(f"\nQ4  reports containing 'infarct' AND 'basal'")
    print(f"    {len(hits)} studies")
    for study in hits[:2]:
        print(f"    {study.study_date}  {study.patient_id}  {study.protocol}")

    print("\nQ5  busiest patients")
    for patient_id, total in index.busiest_patients(5):
        print(f"    {patient_id}  {total} studies")

    empty = index.by_date.range_query("2030-01-01", "2030-01-02")
    assert empty == []
    print("\nEdge case: empty date range returns 0 studies, no exception.")


if __name__ == "__main__":
    main()
