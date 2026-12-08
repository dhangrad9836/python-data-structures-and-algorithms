"""A deterministic 12-bit MR-like phantom.

Two lesions and one ventricular ring over a mild gradient, with a tiny
deterministic ripple so the histogram is not three perfect spikes.
"""

from __future__ import annotations

SIZE = 64
MAX_INTENSITY = 4095

LESIONS = [
    {"cx": 20, "cy": 22, "r": 6, "value": 1850, "name": "left frontal lesion"},
    {"cx": 48, "cy": 18, "r": 4, "value": 2750, "name": "right frontal lesion"},
]

RING = {"cx": 33, "cy": 33, "inner": 7, "outer": 10, "value": 900, "name": "ventricular ring"}


def build_phantom(size: int = SIZE) -> list[list[int]]:
    """Row-major matrix: image[y][x], y increasing downwards."""
    image: list[list[int]] = []
    for y in range(size):
        row: list[int] = []
        for x in range(size):
            value = 120 + (x * 3 + y * 2) // 4
            value += (x * 7 + y * 11) % 9
            row.append(value)
        image.append(row)

    for y in range(size):
        for x in range(size):
            distance = ((x - RING["cx"]) ** 2 + (y - RING["cy"]) ** 2) ** 0.5
            if RING["inner"] <= distance <= RING["outer"]:
                image[y][x] = RING["value"]
            for lesion in LESIONS:
                if (x - lesion["cx"]) ** 2 + (y - lesion["cy"]) ** 2 <= lesion["r"] ** 2:
                    image[y][x] = lesion["value"]
    return image


def metadata() -> dict[str, str]:
    """The header fields a tech would glance at before trusting the pixels."""
    return {
        "modality": "MR",
        "sequence": "AX T2",
        "tr_ms": "4000",
        "te_ms": "92",
        "slice_thickness_mm": "3.0",
        "matrix": f"{SIZE}x{SIZE}",
        "bit_depth": "12",
    }


def as_text(image: list[list[int]], threshold: int = 800) -> list[str]:
    """A quick visual check: one character per pixel."""
    return ["".join("#" if value >= threshold else "." for value in row) for row in image]
