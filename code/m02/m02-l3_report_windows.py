"""report_windows.py  -  strings as sequences, and the sliding window.

Three small jobs that show up in every imaging report pipeline: read a DICOM
tag line, find the longest stretch of a report with no repeated character, and
compress a row of pixel values with run-length encoding.

Run: python report_windows.py
"""

from __future__ import annotations

REPORT = (
    "Axial T2 through the upper abdomen demonstrates a simple renal cyst "
    "in the left kidney with no hydronephrosis."
)


def parse_tag(line: str) -> tuple[str, str]:
    """Take '(0010,0010) PN 19800101 DOE^JANE' apart without a regex."""
    tag, rest = line.split(" ", 1)
    fields = rest.split()
    return tag, fields[-1]


def longest_unique_window(text: str) -> tuple[str, int]:
    """Longest substring without a repeated character. O(n) with a set."""
    seen: set[str] = set()
    left = 0
    best_start = 0
    best_len = 0

    for right, char in enumerate(text):
        while char in seen:
            seen.remove(text[left])
            left += 1
        seen.add(char)
        window = right - left + 1
        if window > best_len:
            best_len = window
            best_start = left

    return text[best_start : best_start + best_len], best_start


def encode_rle(values: list[int]) -> str:
    """'0 0 0 7 7' becomes '3:0 2:7'."""
    if not values:
        return ""
    parts: list[str] = []
    current = values[0]
    count = 1
    for value in values[1:]:
        if value == current:
            count += 1
        else:
            parts.append(f"{count}:{current}")
            current = value
            count = 1
    parts.append(f"{count}:{current}")
    return " ".join(parts)


def decode_rle(encoded: str) -> list[int]:
    """Inverse of encode_rle."""
    values: list[int] = []
    for chunk in encoded.split():
        count_text, value_text = chunk.split(":")
        values.extend([int(value_text)] * int(count_text))
    return values


def main() -> None:
    tag, value = parse_tag("(0010,0010) PN 19800101 DOE^JANE")
    print(f"tag {tag} -> {value!r}")

    window, start = longest_unique_window(REPORT)
    print(f"longest unique window: {window!r} ({len(window)} chars at index {start})")

    row = [0] * 12 + [3000] * 3 + [0] * 12
    encoded = encode_rle(row)
    print("row length:", len(row))
    print("RLE:", encoded)
    print("round trip ok:", decode_rle(encoded) == row)


if __name__ == "__main__":
    main()
