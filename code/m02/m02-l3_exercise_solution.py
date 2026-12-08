"""Exercise solution: the longest worklist stretch with at most two protocols.

Run: python exercise_solution.py
"""

from __future__ import annotations

WORKLIST = ["AX T2", "AX T2", "AX T1", "AX T1", "SAG T2", "SAG T2", "SAG T2", "DWI", "DWI"]


def longest_two_protocols(worklist: list[str]) -> list[str]:
    """Longest slice of the worklist using at most two distinct protocols."""
    counts: dict[str, int] = {}
    left = 0
    best_start = 0
    best_len = 0

    for right, protocol in enumerate(worklist):
        counts[protocol] = counts.get(protocol, 0) + 1
        while len(counts) > 2:
            counts[worklist[left]] -= 1
            if counts[worklist[left]] == 0:
                del counts[worklist[left]]
            left += 1
        if right - left + 1 > best_len:
            best_len = right - left + 1
            best_start = left

    return worklist[best_start : best_start + best_len]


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
print("compressed length:", len(encoded), "for", len(row), "pixels")
