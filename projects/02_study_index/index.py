"""Hash index, date BST, sorted list and inverted index over report text."""

from __future__ import annotations

import re
from bisect import bisect_left, bisect_right

from dicomlite import Study

STOPWORDS = {"a", "an", "and", "at", "in", "no", "of", "the", "to", "with"}


def tokens(text: str) -> list[str]:
    """Lowercase word tokens, minus the words that carry no query signal."""
    return [w for w in re.findall(r"[a-z]+", text.lower()) if w not in STOPWORDS]


class BSTNode:
    __slots__ = ("key", "study", "left", "right")

    def __init__(self, key: tuple[str, str], study: Study) -> None:
        self.key = key
        self.study = study
        self.left: BSTNode | None = None
        self.right: BSTNode | None = None


class DateBST:
    """Ordered by (study_date, study_uid); range queries prune subtrees."""

    def __init__(self) -> None:
        self.root: BSTNode | None = None
        self.nodes_created = 0
        self.nodes_visited = 0

    def insert(self, study: Study) -> None:
        node = BSTNode((study.study_date, study.study_uid), study)
        self.nodes_created += 1
        if self.root is None:
            self.root = node
            return
        current = self.root
        while True:
            if node.key < current.key:
                if current.left is None:
                    current.left = node
                    return
                current = current.left
            else:
                if current.right is None:
                    current.right = node
                    return
                current = current.right

    def range_query(self, low: str, high: str) -> list[Study]:
        """All studies with low <= study_date <= high, in date order."""
        found: list[Study] = []

        def walk(node: BSTNode | None) -> None:
            if node is None:
                return
            self.nodes_visited += 1
            if node.key[0] >= low:
                walk(node.left)
            if low <= node.key[0] <= high:
                found.append(node.study)
            if node.key[0] <= high:
                walk(node.right)

        walk(self.root)
        return sorted(found, key=lambda s: (s.study_date, s.study_uid))


class StudyIndex:
    """Everything the CLI needs, built in one pass plus one sort."""

    def __init__(self) -> None:
        self.by_patient: dict[str, list[Study]] = {}
        self.by_uid: dict[str, Study] = {}
        self.by_date = DateBST()
        self._studies: list[Study] = []
        self._keys: list[tuple[str, str]] = []
        self._postings: dict[str, set[str]] = {}
        self.term_count = 0

    def add(self, study: Study) -> None:
        self.by_uid[study.study_uid] = study
        self.by_patient.setdefault(study.patient_id, []).append(study)
        self._studies.append(study)
        self.by_date.insert(study)

    def finish(self) -> None:
        """Sort once for bisect and build the inverted index."""
        self._studies.sort(key=lambda s: (s.study_date, s.study_uid))
        self._keys = [(s.study_date, s.study_uid) for s in self._studies]
        for study in self._studies:
            for term in tokens(study.report):
                self._postings.setdefault(term, set()).add(study.study_uid)
        self.term_count = len(self._postings)

    def patient_studies(self, patient_id: str) -> list[Study]:
        studies = self.by_patient.get(patient_id, [])
        return sorted(studies, key=lambda s: (s.study_date, s.study_uid))

    def date_range_bisect(self, low: str, high: str) -> list[Study]:
        start = bisect_left(self._keys, (low, ""))
        stop = bisect_right(self._keys, (high, "\uffff"))
        return self._studies[start:stop]

    def date_range_brute(self, low: str, high: str) -> list[Study]:
        return [s for s in self._studies if low <= s.study_date <= high]

    def search(self, text: str) -> list[Study]:
        """AND query: every token must appear in the report."""
        terms = tokens(text)
        if not terms:
            return []
        posting = [self._postings.get(term, set()) for term in terms]
        uids = set.intersection(*posting)
        return [self.by_uid[uid] for uid in sorted(uids)]

    def busiest_patients(self, limit: int = 5) -> list[tuple[str, int]]:
        ranked = [(-len(studies), patient) for patient, studies in self.by_patient.items()]
        ranked.sort()
        return [(patient, -count) for count, patient in ranked[:limit]]
