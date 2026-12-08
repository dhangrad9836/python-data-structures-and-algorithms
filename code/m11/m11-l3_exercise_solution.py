"""Complete tests for the ring buffer. Run: python -m unittest -v"""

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
        self.assertEqual(rb.overwritten, 0)

    def test_exactly_capacity_does_not_overwrite(self) -> None:
        rb = RingBuffer(2)
        rb.push(1.0)
        rb.push(2.0)
        self.assertEqual(rb.values(), [1.0, 2.0])
        self.assertEqual(rb.overwritten, 0)

    def test_oldest_is_dropped_on_overflow(self) -> None:
        rb = RingBuffer(2)
        rb.push(1.0)
        rb.push(2.0)
        rb.push(3.0)
        self.assertEqual(rb.values(), [2.0, 3.0])
        self.assertEqual(rb.overwritten, 1)

    def test_wraps_more_than_once(self) -> None:
        rb = RingBuffer(3)
        for value in range(10):
            rb.push(float(value))
        self.assertEqual(rb.values(), [7.0, 8.0, 9.0])
        self.assertEqual(rb.overwritten, 7)

    def test_zero_capacity_is_rejected(self) -> None:
        with self.assertRaises(ValueError):
            RingBuffer(0)


if __name__ == "__main__":
    unittest.main(verbosity=2)
