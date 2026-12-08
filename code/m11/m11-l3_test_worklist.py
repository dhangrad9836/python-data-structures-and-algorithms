"""Tests for a tiny priority worklist. Run: python -m unittest -v"""

from __future__ import annotations

import unittest
from collections import deque


class Worklist:
    """FIFO worklist where urgent cases jump to the front."""

    def __init__(self) -> None:
        self._items: deque[str] = deque()

    def add(self, accession: str, urgent: bool = False) -> None:
        if urgent:
            self._items.appendleft(accession)
        else:
            self._items.append(accession)

    def next(self) -> str:
        if not self._items:
            raise IndexError("worklist is empty")
        return self._items.popleft()

    def __len__(self) -> int:
        return len(self._items)


class TestWorklist(unittest.TestCase):
    def test_fifo_for_routine_cases(self) -> None:
        wl = Worklist()
        wl.add("A-1")
        wl.add("A-2")
        self.assertEqual(wl.next(), "A-1")
        self.assertEqual(wl.next(), "A-2")

    def test_urgent_jumps_the_queue(self) -> None:
        wl = Worklist()
        wl.add("A-1")
        wl.add("A-2")
        wl.add("A-3", urgent=True)
        self.assertEqual(wl.next(), "A-3")

    def test_urgent_cases_keep_lifo_order(self) -> None:
        wl = Worklist()
        wl.add("A-1", urgent=True)
        wl.add("A-2", urgent=True)
        self.assertEqual(wl.next(), "A-2")  # newest urgent first

    def test_empty_pop_raises(self) -> None:
        with self.assertRaises(IndexError):
            Worklist().next()

    def test_len_tracks_adds_and_pops(self) -> None:
        wl = Worklist()
        wl.add("A-1")
        wl.add("A-2")
        wl.next()
        self.assertEqual(len(wl), 1)


if __name__ == "__main__":
    unittest.main(verbosity=2)
