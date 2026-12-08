"""Add delete() and shrink-on-low-load to the chained map."""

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
    main()
