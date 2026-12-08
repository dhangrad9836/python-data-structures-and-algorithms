"""Add tests for a ring buffer. Run: python -m unittest -v"""

from __future__ import annotations

import unittest


class RingBuffer:
    def __init__(self, capacity: int) -> None:
        if capacity <= 0:
            raise ValueError("capacity must be positive")
        self.capacity = capacity
        self._data: list[float] = []
        self.overwritten = 0

    def push(self, value: float) -> None:
        if len(self._data) == self.capacity:
            self._data.pop(0)
            self.overwritten += 1
        self._data.append(value)

    def values(self) -> list[float]:
        return list(self._data)


class TestRingBuffer(unittest.TestCase):
    def test_stores_until_full(self) -> None:
        rb = RingBuffer(3)
        rb.push(1.0)
        rb.push(2.0)
        self.assertEqual(rb.values(), [1.0, 2.0])

    # TODO: boundary test at exactly capacity
    # TODO: overwrite test
    # TODO: wrap-around test


if __name__ == "__main__":
    unittest.main(verbosity=2)
