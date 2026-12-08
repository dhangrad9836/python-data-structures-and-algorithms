"""dynamic_array.py  -  a list that grows itself, with the resizes on show.

Python lists are dynamic arrays. This is the same structure written by hand so
the doubling, the copy and the amortised O(1) append stop being folklore.

Run: python dynamic_array.py
"""

from __future__ import annotations


class DynamicArray:
    """A fixed-size block of slots plus a size counter."""

    def __init__(self, capacity: int = 2) -> None:
        self._slots: list[int | None] = [None] * capacity
        self._size = 0
        self.resizes = 0

    def __len__(self) -> int:
        return self._size

    @property
    def capacity(self) -> int:
        return len(self._slots)

    def __getitem__(self, index: int) -> int:
        if not 0 <= index < self._size:
            raise IndexError(f"index {index} outside 0..{self._size - 1}")
        value = self._slots[index]
        assert value is not None
        return value

    def append(self, value: int) -> None:
        """O(1) amortised: two appends in three cost one slot assignment."""
        if self._size == self.capacity:
            self._resize(self.capacity * 2)
        self._slots[self._size] = value
        self._size += 1

    def insert(self, index: int, value: int) -> None:
        """O(n): everything to the right of the gap has to move."""
        if not 0 <= index <= self._size:
            raise IndexError("insert index out of range")
        if self._size == self.capacity:
            self._resize(self.capacity * 2)
        for i in range(self._size, index, -1):
            self._slots[i] = self._slots[i - 1]
        self._slots[index] = value
        self._size += 1

    def pop(self) -> int:
        """O(1): shrink the size, clear the slot, return the old tail."""
        if self._size == 0:
            raise IndexError("pop from empty array")
        self._size -= 1
        value = self._slots[self._size]
        self._slots[self._size] = None
        assert value is not None
        return value

    def _resize(self, new_capacity: int) -> None:
        """Copy every live element into the bigger block: O(n)."""
        new_slots: list[int | None] = [None] * new_capacity
        for i in range(self._size):
            new_slots[i] = self._slots[i]
        self._slots = new_slots
        self.resizes += 1

    def values(self) -> list[int]:
        return [self[i] for i in range(self._size)]


def main() -> None:
    slices = DynamicArray()

    print("appending 10 slice numbers")
    for number in range(1, 11):
        before = slices.capacity
        slices.append(number)
        if slices.capacity != before:
            print(f"  append {number:>2}: size {len(slices):>2}, capacity {slices.capacity:>2}  <- resize")
        else:
            print(f"  append {number:>2}: size {len(slices):>2}, capacity {slices.capacity:>2}")

    print(f"\nresizes while appending 10 items: {slices.resizes}")

    slices.insert(0, 99)
    print("after insert(0, 99):", slices.values()[:6], "...")
    print("popped from the tail:", slices.pop())
    print("size now:", len(slices), "capacity now:", slices.capacity)


if __name__ == "__main__":
    main()
