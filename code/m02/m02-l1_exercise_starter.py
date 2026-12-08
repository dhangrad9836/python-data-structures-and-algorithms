"""Exercise starter: add remove() and extend() to the dynamic array.

Run: python exercise_starter.py
"""

from __future__ import annotations


class DynamicArray:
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
        value = self._slots[index]
        assert value is not None
        return value

    def append(self, value: int) -> None:
        if self._size == self.capacity:
            self._grow()
        self._slots[self._size] = value
        self._size += 1

    def _grow(self) -> None:
        new_slots: list[int | None] = [None] * (self.capacity * 2)
        for i in range(self._size):
            new_slots[i] = self._slots[i]
        self._slots = new_slots
        self.resizes += 1

    def remove(self, index: int) -> int:
        """Delete the item at index and return it. Shift the tail left."""
        # TODO: implement the shift, then shrink the size
        return 0

    def extend(self, values: list[int]) -> None:
        """Append every value, growing as needed."""
        # TODO: implement without calling append for every element if you can
        return None

    def values(self) -> list[int]:
        return [self[i] for i in range(self._size)]


items = DynamicArray()
items.extend([1, 2, 3, 4])
print("after extend:", items.values(), "capacity", items.capacity)
print("removed:", items.remove(1))
print("values:", items.values())

for n in range(1000):
    items.append(n)

print("capacity after 1,000 appends:", items.capacity)
print("resizes:", items.resizes)
