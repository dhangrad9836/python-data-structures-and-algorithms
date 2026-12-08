"""delete() plus shrink-on-low-load, verified on twelve keys."""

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
    main()
