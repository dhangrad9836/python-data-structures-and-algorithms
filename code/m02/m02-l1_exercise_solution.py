"""Exercise solution: remove() and extend() on the dynamic array.

Run: python exercise_solution.py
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
        if not 0 <= index < self._size:
            raise IndexError("remove index out of range")
        removed = self._slots[index]
        for i in range(index, self._size - 1):
            self._slots[i] = self._slots[i + 1]
        self._size -= 1
        self._slots[self._size] = None
        assert removed is not None
        return removed

    def extend(self, values: list[int]) -> None:
        """Append every value, growing at most once when it fits."""
        needed = self._size + len(values)
        while self.capacity < needed:
            self._grow()
        for value in values:
            self._slots[self._size] = value
            self._size += 1

    def values(self) -> list[int]:
        return [self[i] for i in range(self._size)]


items = DynamicArray()
items.extend([1, 2, 3, 4])
print("after extend:", items.values(), "capacity", items.capacity)
print("removed:", items.remove(1))
print("values:", items.values())

for n in range(1000):
    items.append(n)

print("capacity after 1,004 appends:", items.capacity)
print("resizes:", items.resizes)
