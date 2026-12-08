"""A chained hash table with a deterministic hash.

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
    main()
