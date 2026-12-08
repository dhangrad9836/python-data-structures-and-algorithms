"""Exercise starter: the longest worklist stretch with at most two protocols.

Run: python exercise_starter.py
"""

from __future__ import annotations

WORKLIST = ["AX T2", "AX T2", "AX T1", "AX T1", "SAG T2", "SAG T2", "SAG T2", "DWI", "DWI"]


def longest_two_protocols(worklist: list[str]) -> list[str]:
    """Longest slice of the worklist using at most two distinct protocols."""
    # TODO: grow the window with `right`; while it holds more than two
    # distinct protocols, shrink it from `left` and fix the counts
    return []


def encode_rle(values: list[int]) -> str:
    if not values:
        return ""
    parts: list[str] = []
    current, count = values[0], 1
    for value in values[1:]:
        if value == current:
            count += 1
        else:
            parts.append(f"{count}:{current}")
            current, count = value, 1
    parts.append(f"{count}:{current}")
    return " ".join(parts)


def decode_rle(encoded: str) -> list[int]:
    values: list[int] = []
    for chunk in encoded.split():
        count_text, value_text = chunk.split(":")
        values.extend([int(value_text)] * int(count_text))
    return values


window = longest_two_protocols(WORKLIST)
print("longest two-protocol window:", window, "length", len(window))

row = [512] * 4 + [4095] * 6 + [512] * 2
encoded = encode_rle(row)
print("encoded:", encoded)
print("round trip ok:", decode_rle(encoded) == row)
