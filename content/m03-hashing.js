export default {
  id: "m03",
  number: 3,
  title: "Hash Tables & the Patient Index",
  tagline:
    "Turn a 64-character UID into a small integer and a two-million-study archive into an instant lookup.",
  hours: 5,
  theme:
    "The department already runs on hash tables: the modality worklist, the PACS prior-study lookup, the duplicate-detection queue. This module builds one from scratch so the magic becomes bookkeeping.",
  prereqs:
    "Module 1 (growth rates) and Module 2 (arrays) — you should be comfortable with list indexing and the idea of O(1) versus O(n).",
  objectives: [
    "Explain what a hash function, a bucket, a collision and a load factor are, and how they combine into a dictionary.",
    "Implement a chained hash table with set, get, delete and resize, and measure its occupancy.",
    "Use dict, set and Counter to count, group and de-duplicate a worklist in a single pass.",
    "Design a composite-key index that answers per-patient queries in O(1) plus the cost of sorting the answer.",
  ],
  lessons: [
    {
      id: "m03-l1",
      title: "What a Dictionary Actually Does",
      minutes: 30,
      summary:
        "Hash, bucket, collision, resize: the four ideas inside every Python dict, built by hand.",
      body: [
        {
          t: "p",
          text: "It is 03:40. A patient is back for follow-up and you need the prior MR from fourteen months ago. The accession number is eighteen characters long, the PACS holds 2.4 million studies, and the images open before your hand leaves the mouse. No scan of 2.4 million records happened in that time. Something turned the accession number into a small number and jumped straight to the shelf.",
        },
        {
          t: "p",
          text: "That something is a **hash table**, and Python's `dict` is one. The recipe has three steps. A **hash function** turns the key into an integer. The table takes that integer **modulo its capacity** to get a bucket index. The bucket holds the entry. Lookup repeats the same three steps, so it does the same small amount of work whether the archive holds twelve studies or twelve million.",
        },
        {
          t: "note",
          kind: "mri",
          title: "Why the key is a long string",
          text: "A `StudyInstanceUID` is a dotted decimal string of up to 64 characters. Comparing two of them costs up to 64 character comparisons; comparing two bucket indices costs one integer comparison. Hashing pays that string cost once, at insert time, and never again.",
        },
        {
          t: "table",
          head: ["Operation", "Average", "Worst case"],
          rows: [
            ["insert / set", "O(1)", "O(n)"],
            ["lookup / get", "O(1)", "O(n)"],
            ["delete", "O(1)", "O(n)"],
            ["resize (rare)", "O(n)", "O(n)"],
          ],
        },
        { t: "h", text: "Collisions are normal, not errors" },
        {
          t: "p",
          text: "Two different keys can produce the same bucket index. There are only so many buckets and far more possible UIDs, so collisions are guaranteed by counting, not by bad luck. **Separate chaining** gives each bucket a small list and appends colliding entries to it. **Open addressing** stores one entry per slot and probes forward to the next free one; Python's own `dict` uses open addressing with perturbed probing, which is why its entries are spread across a contiguous array.",
        },
        {
          t: "p",
          text: "The **load factor** is keys divided by buckets. At 0.75 the chains get long enough that lookups start behaving like short linear scans, so the table allocates twice as many buckets and rehashes every entry. That resize costs O(n), but it happens after n/2 cheap inserts, so the *amortised* cost per insert stays O(1). The same doubling trick you will meet again in `list.append`.",
        },
        {
          t: "note",
          kind: "warn",
          title: "The worst case is real",
          text: "If an attacker can choose keys that all collide, every lookup becomes a linear scan and a web service falls over. Python randomises string hashing per process (see `PYTHONHASHSEED`) precisely to make that attack impractical. The O(1) promise assumes a decent hash and a bounded load factor — both are design choices, not gifts.",
        },
        {
          t: "p",
          text: "The program below writes the whole mechanism out: a polynomial hash, buckets of lists, and a resize at 0.75. It prints the occupancy after every insert so you can watch a chain form and then disappear when the table doubles.",
        },
      ],
      code: {
        filename: "hash_map.py",
        caption:
          "Watch `buckets=` after the seventh insert: that is the resize, and every key is rehashed into the new array.",
        source: String.raw`"""A chained hash table with a deterministic hash.

Run: python hash_map.py
"""

from __future__ import annotations


class HashMap:
    """Accession number -> sequence count, with separate chaining."""

    def __init__(self, capacity: int = 8) -> None:
        self._buckets: list[list[tuple[str, int]]] = [[] for _ in range(capacity)]
        self._size = 0
        self._resizes = 0

    @staticmethod
    def _hash(key: str) -> int:
        # Polynomial rolling hash: h = h * 31 + character code.
        # Python's own hash() is randomised per process on purpose, which
        # would make this demo print a different layout on every run.
        h = 0
        for ch in key:
            h = (h * 31 + ord(ch)) & 0xFFFFFFFF
        return h

    def _index(self, key: str) -> int:
        return self._hash(key) % len(self._buckets)

    def set(self, key: str, value: int) -> None:
        bucket = self._buckets[self._index(key)]
        for i, (existing, _) in enumerate(bucket):
            if existing == key:
                bucket[i] = (key, value)   # overwrite: size unchanged
                return
        bucket.append((key, value))
        self._size += 1
        if self.load_factor() > 0.75:
            self._resize()

    def get(self, key: str) -> int:
        for existing, value in self._buckets[self._index(key)]:
            if existing == key:
                return value
        raise KeyError(key)

    def __len__(self) -> int:
        return self._size

    @property
    def capacity(self) -> int:
        return len(self._buckets)

    def load_factor(self) -> float:
        return self._size / len(self._buckets)

    def occupancy(self) -> list[int]:
        """Chain length per bucket, so collisions are visible."""
        return [len(bucket) for bucket in self._buckets]

    def _resize(self) -> None:
        old_buckets = self._buckets
        self._buckets = [[] for _ in range(len(old_buckets) * 2)]
        self._size = 0
        self._resizes += 1
        for bucket in old_buckets:
            for key, value in bucket:
                self.set(key, value)


def main() -> None:
    table = HashMap()
    accessions = [f"ACC-{n:04d}" for n in range(1001, 1013)]

    print(f"start: capacity={table.capacity} buckets={table.occupancy()}")
    for count, accession in enumerate(accessions, start=1):
        table.set(accession, count)
        print(
            f"{accession}: size={len(table)} load={table.load_factor():.2f} "
            f"buckets={table.occupancy()}"
        )

    print()
    print(f"resizes={table._resizes} capacity={table.capacity}")
    print(f"lookup ACC-1007 -> {table.get('ACC-1007')}")
    print(f"longest chain={max(table.occupancy())}")


if __name__ == "__main__":
    main()`,
      },
      quiz: [
        {
          q: "In a chained hash table, what does the load factor measure?",
          options: [
            "Keys divided by buckets",
            "Bytes of memory used per key",
            "The number of collisions that have happened so far",
            "The length of the longest chain",
          ],
          answer: 0,
          why: "Load factor is size / capacity. It is a ratio, so the same number means the same pressure at 8 buckets and at 8 million. Collisions and chain lengths are consequences of a high load factor, not the definition.",
        },
        {
          q: "Why can a dict lookup degrade to O(n)?",
          options: [
            "Because Python dictionaries preserve insertion order",
            "Because every key can land in the same bucket, leaving one chain of length n",
            "Because the table is stored on disk instead of memory",
            "Because hashing a string takes time proportional to its length",
          ],
          answer: 1,
          why: "Average O(1) assumes keys spread out. If the hash or the capacity is bad, all n entries share one bucket and a lookup walks the chain. Hashing the key is O(length of key), which is bounded by 64 characters for a UID — a constant, not n.",
        },
        {
          q: "The table doubles its capacity when the load factor passes 0.75. What does one insert that triggers a resize cost?",
          options: [
            "O(1), because resizing is constant time",
            "O(log n), because it re-sorts the keys",
            "O(n), because every entry is rehashed — but amortised O(1) over all inserts",
            "O(n²), because every pair of keys collides during the move",
          ],
          answer: 2,
          why: "A resize allocates a bigger array and rehashes all n entries, so that single insert is O(n). Because the capacity doubles, resizes happen geometrically often, and the total work over n inserts stays linear — O(1) amortised.",
        },
      ],
      exercise: {
        title: "Delete, and shrink when the table empties",
        prompt:
          "A worklist cache has to forget studies when they are archived. Add `delete(key)` to the chained map, then add a shrink rule: when the load factor drops below 0.15 and the capacity is above 8, halve the capacity. Keep `get` raising `KeyError` for missing keys.",
        tasks: [
          "Implement `delete` by removing the pair from its bucket chain and decrementing the size.",
          "Implement `_maybe_shrink` and call it after a successful delete.",
          "Uncomment the delete loop: ten of twelve keys go, the load factor falls to 0.125 and the table halves.",
        ],
        starter: String.raw`"""Add delete() and shrink-on-low-load to the chained map."""

from __future__ import annotations


class HashMap:
    def __init__(self, capacity: int = 8) -> None:
        self._buckets: list[list[tuple[str, int]]] = [[] for _ in range(capacity)]
        self._size = 0

    def set(self, key: str, value: int) -> None:
        bucket = self._buckets[self._hash(key) % len(self._buckets)]
        for i, (existing, _) in enumerate(bucket):
            if existing == key:
                bucket[i] = (key, value)
                return
        bucket.append((key, value))
        self._size += 1

    # TODO: delete(key) -> None (raise KeyError when absent)
    # TODO: _maybe_shrink() -> None, called after a delete

    def __len__(self) -> int:
        return self._size

    @property
    def capacity(self) -> int:
        return len(self._buckets)

    def load_factor(self) -> float:
        return self._size / len(self._buckets)

    def occupancy(self) -> list[int]:
        return [len(bucket) for bucket in self._buckets]

    @staticmethod
    def _hash(key: str) -> int:
        h = 0
        for ch in key:
            h = (h * 31 + ord(ch)) & 0xFFFFFFFF
        return h


def main() -> None:
    table = HashMap()
    for n in range(1001, 1013):
        table.set(f"ACC-{n}", n)
    print("before:", table.capacity, table.occupancy())

    # Uncomment once delete() and _maybe_shrink() work.
    # for n in range(1001, 1011):
    #     table.delete(f"ACC-{n}")
    # print("after: ", table.capacity, table.occupancy())


if __name__ == "__main__":
    main()`,
        solution: String.raw`"""delete() plus shrink-on-low-load, verified on twelve keys."""

from __future__ import annotations


class HashMap:
    def __init__(self, capacity: int = 8) -> None:
        self._buckets: list[list[tuple[str, int]]] = [[] for _ in range(capacity)]
        self._size = 0

    def set(self, key: str, value: int) -> None:
        bucket = self._buckets[self._hash(key) % len(self._buckets)]
        for i, (existing, _) in enumerate(bucket):
            if existing == key:
                bucket[i] = (key, value)
                return
        bucket.append((key, value))
        self._size += 1
        if self.load_factor() > 0.75:
            self._resize(len(self._buckets) * 2)

    def delete(self, key: str) -> None:
        bucket = self._buckets[self._hash(key) % len(self._buckets)]
        for i, (existing, _) in enumerate(bucket):
            if existing == key:
                del bucket[i]          # chaining: no tombstones needed
                self._size -= 1
                self._maybe_shrink()
                return
        raise KeyError(key)

    def __len__(self) -> int:
        return self._size

    @property
    def capacity(self) -> int:
        return len(self._buckets)

    def load_factor(self) -> float:
        return self._size / len(self._buckets)

    def occupancy(self) -> list[int]:
        return [len(bucket) for bucket in self._buckets]

    def _maybe_shrink(self) -> None:
        # Halving keeps amortised cost O(1). Shrinking too eagerly would
        # thrash: delete/insert/delete around the threshold would resize
        # on every operation, so wait until the table is quite empty.
        if self._size / len(self._buckets) < 0.15 and len(self._buckets) > 8:
            self._resize(len(self._buckets) // 2)

    def _resize(self, capacity: int) -> None:
        old = self._buckets
        self._buckets = [[] for _ in range(capacity)]
        self._size = 0
        for bucket in old:
            for key, value in bucket:
                self.set(key, value)

    @staticmethod
    def _hash(key: str) -> int:
        h = 0
        for ch in key:
            h = (h * 31 + ord(ch)) & 0xFFFFFFFF
        return h


def main() -> None:
    table = HashMap()
    keys = [f"ACC-{n}" for n in range(1001, 1013)]
    for n, key in enumerate(keys, start=1):
        table.set(key, n)
    print("before:", table.capacity, table.occupancy())
    for key in keys[:10]:
        table.delete(key)
    print("after: ", table.capacity, table.occupancy())
    print("size:", len(table), "load:", round(table.load_factor(), 2))
    try:
        table.delete("ACC-9999")
    except KeyError as err:
        print("missing key raises KeyError:", err)


if __name__ == "__main__":
    main()`,
        expected:
          "before: 16 [1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 2, 1, 1, 1]\nafter:  8 [0, 0, 0, 1, 1, 0, 0, 0]\nsize: 2 load: 0.25\nmissing key raises KeyError: 'ACC-9999'",
      },
      takeaways: [
        "A dict is an array of buckets plus a function from key to bucket index; everything else is collision handling.",
        "Average O(1) depends on a good hash and a bounded load factor, and the worst case is genuinely O(n).",
        "Resizing is O(n) once and O(1) amortised across all inserts, which is why doubling beats growing by one.",
        "Chaining makes deletion trivial; open addressing needs tombstones and tends to be faster because it stays in one array.",
      ],
    },
    {
      id: "m03-l2",
      title: "Counting Modalities in One Pass",
      minutes: 30,
      summary:
        "Frequency maps, sets and the two-sum pattern, all applied to a Monday worklist export.",
      body: [
        {
          t: "p",
          text: "A coordinator exports Monday's worklist as thirteen rows and asks four questions: how many studies per modality, which protocol is busiest, are any images duplicated, and which two contrast volumes could share a vial. Every one of those questions is a hash-table question wearing a different coat.",
        },
        {
          t: "p",
          text: "Counting is the simplest. `counts[modality] = counts.get(modality, 0) + 1` performs one lookup and one insert per row, so the whole pass is O(n) and the table holds only the distinct modalities. `collections.Counter` wraps exactly that loop, with `most_common()` on top. A `set` does the same trick for presence: `if uid in seen` is an average O(1) question answered by hashing the UID, not by scanning every UID you have already met.",
        },
        {
          t: "note",
          kind: "mri",
          title: "A duplicate UID is not a second image",
          text: "`SOPInstanceUID` identifies one image instance. If the same UID appears twice in a worklist export it usually means the study was re-sent — a retry, a repeated push from the modality, or two systems writing the same row. De-duplicating on the UID is the difference between counting 13 studies and counting 12.",
        },
        { t: "h", text: "Grouping is a dict of lists" },
        {
          t: "p",
          text: "`groups.setdefault(protocol, []).append(accession)` builds a protocol → accessions map in one pass. Python's dict preserves insertion order, so the output is stable without sorting. If you need the groups in alphabetical order, sort the keys once at the end — O(k log k) for k groups, not O(n log n) for n studies.",
        },
        {
          t: "p",
          text: "The last question is the interesting one. Finding two volumes that add up to a 30 mL vial sounds like a double loop: compare every pair, O(n²). But for each volume `v` you only need to know whether `30 - v` has already been seen. Keep a dict of volumes seen so far and the question becomes one lookup per row. This is the **two-sum pattern**, and it is the same move you will use for dose pairs, matching series to reconstructions, and roughly half of the easy problems in a coding interview.",
        },
        {
          t: "code",
          filename: "two_sum_shape.py",
          caption:
            "The shape to memorise: check for the complement first, then record the current value.",
          code: String.raw`def pairs_summing_to(volumes: list[int], target: int) -> list[tuple[int, int]]:
    seen: dict[int, int] = {}          # volume -> first index
    pairs: list[tuple[int, int]] = []
    for i, volume in enumerate(volumes):
        need = target - volume
        if need in seen:               # O(1) average
            pairs.append((seen[need], i))
        seen.setdefault(volume, i)     # keep the earliest index
    return pairs`,
        },
        {
          t: "p",
          text: "Total time O(n), extra space O(n). You traded memory for a factor of n, which is the trade you will make constantly in this course. When n is 12 the difference is invisible; when n is the 40,000 rows of a monthly dose audit, it is the difference between a report that finishes and one that does not.",
        },
        {
          t: "note",
          kind: "tip",
          title: "Counter is a dict, not a different idea",
          text: "`Counter(study['modality'] for study in worklist)` is the same O(n) pass with nicer syntax. Use it when counting is the whole job; use a plain dict when you also need to group, cache or attach a payload.",
        },
      ],
      code: {
        filename: "frequency_map.py",
        caption:
          "One pass per question, each O(n). The two-sum scan prints the vial pair without ever building the n² comparison table.",
        source: String.raw`"""Counting, de-duplicating and pairing over a synthetic worklist.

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
    main()`,
      },
      quiz: [
        {
          q: "You need to know whether a SOP Instance UID has already been seen while streaming a worklist. Which structure gives average O(1) per check?",
          options: [
            "A set of UIDs seen so far",
            "A list, checked with `uid in seen`",
            "A list sorted after every insert, checked with binary search",
            "A stack of UIDs",
          ],
          answer: 0,
          why: "A set is a hash table, so membership is average O(1). `in` on a list is O(n) per check and therefore O(n²) for the pass; keeping a list sorted costs O(n) per insert; a stack only gives LIFO access.",
        },
        {
          q: "Counting 40,000 worklist rows by modality into a dict costs O(n) time. What is the space cost?",
          options: [
            "O(1), because there are only a few modalities",
            "O(k) for k distinct modalities — O(n) in the worst case",
            "O(n²), because each row stores a copy of the table",
            "O(log n), because the dict is balanced",
          ],
          answer: 1,
          why: "The table holds one entry per distinct key. With a handful of modalities that is effectively constant, but the honest bound is O(k), and k can equal n. Big-O is about the input size, not about today's data.",
        },
        {
          q: "Which move turns “find two volumes that sum to a target” from O(n²) into O(n)?",
          options: [
            "Nested loops with an early `break`",
            "Sorting the list first, then scanning it once",
            "Storing volumes already seen in a dict and looking up the complement",
            "Using a stack to remember the previous volume",
          ],
          answer: 2,
          why: "For each volume v you ask whether target − v is already in the table, one O(1) lookup. Sorting first gives O(n log n) plus a two-pointer scan, which is a fine answer but not O(n). Early breaks do not change the worst case, and a stack only remembers the most recent value.",
        },
      ],
      exercise: {
        title: "The three busiest protocols, without a full sort",
        prompt:
          "The charge nurse wants the top three protocols by study count. Sorting every protocol to take three is wasteful when the department has hundreds of protocols. Write `top_protocols(studies, k)` that returns k (protocol, count) pairs in descending order using at most O(k) extra space and O(n log k) time — a manual scan or `heapq.nlargest` are both acceptable.",
        tasks: [
          "Count protocols in one pass.",
          "Select the top three without calling `sorted()` on the whole count table.",
          "Print the result and, in a comment, state the complexity of your selection step.",
        ],
        starter: String.raw`"""Top-k protocols without sorting the whole table."""

from __future__ import annotations

from collections import Counter

WORKLIST = [
    {"accession": "ACC-2001", "protocol": "MR Brain w/o"},
    {"accession": "ACC-2002", "protocol": "CT Chest"},
    {"accession": "ACC-2003", "protocol": "MR Lumbar"},
    {"accession": "ACC-2004", "protocol": "MR Brain w/"},
    {"accession": "ACC-2005", "protocol": "US Abdomen"},
    {"accession": "ACC-2006", "protocol": "MR Knee"},
    {"accession": "ACC-2007", "protocol": "CT Head"},
    {"accession": "ACC-2008", "protocol": "MR Brain w/"},
    {"accession": "ACC-2009", "protocol": "MR Prostate w/"},
    {"accession": "ACC-2010", "protocol": "CT Chest"},
    {"accession": "ACC-2011", "protocol": "MR Brain w/o"},
    {"accession": "ACC-2012", "protocol": "MR Lumbar"},
]


def top_protocols(studies: list[dict[str, str]], k: int) -> list[tuple[str, int]]:
    counts = Counter(study["protocol"] for study in studies)
    # TODO: select the k largest counts without sorting the whole dict
    return []


if __name__ == "__main__":
    print(top_protocols(WORKLIST, 3))`,
        solution: String.raw`"""Top-k protocols with a bounded heap: O(n + k log n) time, O(k) space."""

from __future__ import annotations

import heapq
from collections import Counter

WORKLIST = [
    {"accession": "ACC-2001", "protocol": "MR Brain w/o"},
    {"accession": "ACC-2002", "protocol": "CT Chest"},
    {"accession": "ACC-2003", "protocol": "MR Lumbar"},
    {"accession": "ACC-2004", "protocol": "MR Brain w/"},
    {"accession": "ACC-2005", "protocol": "US Abdomen"},
    {"accession": "ACC-2006", "protocol": "MR Knee"},
    {"accession": "ACC-2007", "protocol": "CT Head"},
    {"accession": "ACC-2008", "protocol": "MR Brain w/"},
    {"accession": "ACC-2009", "protocol": "MR Prostate w/"},
    {"accession": "ACC-2010", "protocol": "CT Chest"},
    {"accession": "ACC-2011", "protocol": "MR Brain w/o"},
    {"accession": "ACC-2012", "protocol": "MR Lumbar"},
]


def top_protocols(studies: list[dict[str, str]], k: int) -> list[tuple[str, int]]:
    counts = Counter(study["protocol"] for study in studies)
    # nlargest keeps a heap of size k: O(m log k) for m distinct protocols.
    # Ties break on the protocol name so the output is deterministic.
    return heapq.nlargest(k, counts.items(), key=lambda item: (item[1], item[0]))


def main() -> None:
    for rank, (protocol, count) in enumerate(top_protocols(WORKLIST, 3), start=1):
        print(f"{rank}. {protocol}: {count}")


if __name__ == "__main__":
    main()`,
        expected: "1. MR Lumbar: 2\n2. MR Brain w/o: 2\n3. MR Brain w/: 2",
      },
      takeaways: [
        "Counting, de-duplicating and grouping are all one-pass dict or set operations: O(n) time, O(k) space.",
        "Two-sum replaces a nested loop with one lookup of the complement per item — the highest-leverage pattern in this module.",
        "Counter is sugar over the same dict loop; reach for a plain dict when the value is a list or a record.",
        "Choose the container for the question: set for presence, Counter for frequency, dict-of-list for grouping.",
      ],
    },
    {
      id: "m03-l3",
      title: "Building the Patient Index",
      minutes: 35,
      summary:
        "Composite keys, nested indexes, sorted priors and a cache — plus the four ways an index rots.",
      body: [
        {
          t: "p",
          text: "The radiologist asks one question: “everything for this patient before today's exam”. The PACS answers with a list, oldest first. Behind that list is an index built when the study arrived, not a search performed when the question was asked. That ordering — build once, query many — is what makes a hospital system feel instantaneous at 08:00 with sixty users.",
        },
        {
          t: "p",
          text: "A patient id alone is not enough to identify a study, because a patient can have many. A **composite key** solves it: `(patient_id, accession)` is a tuple, and a tuple of hashable values is itself hashable. One dict from composite key to `Study` gives O(1) exact lookup, while a second dict from patient id to a list of studies gives O(1) grouping. Two indexes, one pass over the data, two different questions answered without scanning.",
        },
        {
          t: "table",
          head: ["Question", "Structure", "Cost per query"],
          rows: [
            ["Exact study lookup", "dict[(patient, accession)]", "O(1) average"],
            ["All studies for a patient", "dict[patient] → list", "O(1) to fetch, O(k) to read"],
            ["Priors in date order", "list sorted at build time", "O(k)"],
            ["Latest impression", "cached function", "O(1) after the first call"],
          ],
        },
        { t: "h", text: "Index once, sort once, cache the expensive part" },
        {
          t: "p",
          text: "Sorting each patient's studies at build time costs O(n log n) overall and makes every later “oldest first” query O(k). Sorting at query time instead keeps inserts cheap but pays O(k log k) on every request — the right choice when writes are constant and reads are rare, the wrong one for a viewer that refreshes constantly. State that trade-off out loud; it is exactly the kind of sentence an interviewer wants to hear.",
        },
        {
          t: "p",
          text: "`functools.lru_cache` memoises a pure function keyed by its arguments, which must be hashable. Caching `latest_impression(patient_id)` is safe while the underlying data does not change; the moment a new study arrives, the cache is stale and you need invalidation. That is the whole difficulty of caching in one sentence: the cache is easy, knowing when to throw it away is not.",
        },
        {
          t: "note",
          kind: "warn",
          title: "Four ways this index breaks",
          text: "**Mutable keys:** a list cannot be a dict key, and a non-frozen dataclass is unhashable because equality is by value. **Unhashable payloads:** you can store a list as a *value* but never as a key. **Lost ordering:** a dict is insertion-ordered, not date-ordered, so “latest” needs an explicit sort or a max. **Memory:** 2.4 million studies with three indexes is three times the bookkeeping, which is why real archives page to disk.",
        },
        {
          t: "p",
          text: "The program builds both indexes from a small study list, returns priors in date order, and demonstrates a cached lookup with `cache_info()` so you can see the hit count rise. Notice that the dataclass is frozen: that is what makes a `Study` usable as a dict key later, and it prevents a bug where a cached result silently changes underneath you.",
        },
      ],
      code: {
        filename: "patient_index.py",
        caption:
          "Two dicts, one pass. The second call to `latest_impression` is a cache hit — `cache_info()` proves it.",
        source: String.raw`"""A patient -> studies index with composite keys and a small cache.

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
    main()`,
      },
      quiz: [
        {
          q: "Why does `(patient_id, accession)` work as a dict key while `[patient_id, accession]` does not?",
          options: [
            "Tuples are stored contiguously in memory",
            "A tuple of hashable values is hashable; a list is mutable and therefore unhashable",
            "Tuples are sorted automatically, which makes hashing possible",
            "Python special-cases tuples that contain strings",
          ],
          answer: 1,
          why: "Hashability requires that the value never changes in a way that alters its hash. Tuples are immutable, so their hash is stable; lists can be mutated, so Python refuses to hash them at all.",
        },
        {
          q: "You sort each patient's study list when the index is built. What have you traded?",
          options: [
            "Memory for time, because the sorted list is a second copy",
            "Insert cost for query cost: slower builds, O(k) “priors in order” queries",
            "Correctness for speed, because sorting loses studies",
            "Nothing — sorting at build time is always strictly better",
          ],
          answer: 1,
          why: "Build-time sorting pays O(n log n) once and makes every ordered read O(k). Query-time sorting keeps writes O(1) but pays O(k log k) per read. Neither is universally better; the workload decides.",
        },
        {
          q: "What does `functools.lru_cache` require of the arguments of the function it wraps?",
          options: [
            "They must be strings",
            "They must be hashable, because they become the cache key",
            "They must be JSON-serialisable",
            "They must be passed by keyword",
          ],
          answer: 1,
          why: "The cache is a dict keyed by the call arguments, so they must be hashable. That is also why passing a list or a dict raises TypeError the first time the wrapper tries to build the key.",
        },
      ],
      exercise: {
        title: "Add a timeline and a cached report lookup",
        prompt:
          "The tumour board wants a one-line timeline per patient and a report lookup by accession that is cached across calls. Extend `PatientIndex` with `timeline(patient_id)` returning `(date, protocol)` tuples in date order, and `report(accession)` returning the impression, decorated with `lru_cache`. Think about what the cache key should be and whether `accession` alone is unique in this dataset.",
        tasks: [
          "Add a third index from accession to Study, or explain in a comment why accession alone is not safe.",
          "Implement `timeline` using the already-sorted per-patient list.",
          "Implement `report` with `lru_cache(maxsize=16)` and print `cache_info()` after three calls.",
        ],
        starter: String.raw`"""Extend the patient index with a timeline and a cached report lookup."""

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
    print(index.timeline("MRN-88421"))`,
        solution: String.raw`"""Timeline plus a cached report lookup, keyed correctly."""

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
    main()`,
        expected:
          "2024-03-11 MR Brain w/o\n2025-01-06 MR Brain w/\n2025-11-02 MR Brain w/o\nStable white matter foci.\nMild atrophy for age.\nStable white matter foci.\nCacheInfo(hits=1, misses=2, maxsize=16, currsize=2)",
      },
      takeaways: [
        "One pass over the data can build several indexes; each index answers a different question in O(1).",
        "A tuple of hashable values is a valid composite key; mutable containers are not.",
        "Sort at build time when reads outnumber writes, at query time when the reverse is true — and say which you chose.",
        "lru_cache buys speed with staleness; its arguments must be hashable, and invalidation is your problem.",
      ],
    },
  ],
  lab: {
    title: "Build the study index",
    brief:
      "Take a flat list of synthetic studies and produce a small index that answers five queries without scanning the list each time. This is the same shape as the indexing layer inside a PACS.",
    steps: [
      {
        title: "Model the record",
        text: "Define a frozen dataclass `Study` with accession, patient_id, study_date, modality, protocol and a short impression. Frozen makes it hashable and prevents accidental mutation.",
      },
      {
        title: "Build two indexes",
        text: "One dict keyed by (patient_id, accession), one dict keyed by patient_id holding date-sorted lists. Do it in a single pass, then sort each bucket.",
      },
      {
        title: "Answer five queries",
        text: "Exact lookup, prior list before a date, count of studies per modality, latest impression, and every study sharing a protocol. Print each answer.",
      },
      {
        title: "Explain the cost",
        text: "For each query, write the complexity as a comment. If a query is O(n), decide whether an index is worth the memory.",
      },
    ],
    code: {
      filename: "lab_index_starter.py",
      caption: "Fill in the three marked methods; the demo prints one line per query.",
      source: String.raw`"""Lab: build a study index and answer five queries."""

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
    main()`,
    },
  },
};
