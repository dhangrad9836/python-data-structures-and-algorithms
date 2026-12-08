"""Analyse one synthetic slice: ROI, lesions, compression, statistics."""

from __future__ import annotations

import math

from imageops import flatten, histogram, integral_image, roi_sum, rle_decode, rle_encode, window_level
from phantom import as_text, build_phantom, metadata
from regions import component_stats, label_components, label_components_union_find, make_mask


def welford(values: list[int]) -> tuple[float, float]:
    """Mean and population standard deviation in a single pass."""
    count = 0
    mean = 0.0
    m2 = 0.0
    for value in values:
        count += 1
        delta = value - mean
        mean += delta / count
        m2 += delta * (value - mean)
    return mean, math.sqrt(m2 / count) if count else 0.0


def main() -> None:
    image = build_phantom()
    height = len(image)
    width = len(image[0])

    header = metadata()
    print("SLICE PIPELINE ANALYZER")
    print("=" * 62)
    print(
        f"{header['modality']} {header['sequence']} | matrix {header['matrix']} | "
        f"TR {header['tr_ms']} ms | TE {header['te_ms']} ms | "
        f"{header['slice_thickness_mm']} mm | {header['bit_depth']}-bit"
    )

    print("\nPhantom (threshold 800)")
    for line in as_text(image):
        print("  " + line)

    table = integral_image(image)
    x0, y0, x1, y1 = 16, 18, 27, 28
    total = roi_sum(table, x0, y0, x1, y1)
    area = (x1 - x0 + 1) * (y1 - y0 + 1)
    print(f"\nROI x {x0}-{x1}, y {y0}-{y1}: sum {total:,}, mean {total / area:.1f}")

    slow_total = sum(image[y][x] for y in range(y0, y1 + 1) for x in range(x0, x1 + 1))
    assert slow_total == total, "integral image disagrees with the nested loop"
    print("Integral image matches the nested loop: True")

    display = window_level(image)
    levels_used = len({value for row in display for value in row})
    print(f"Window/level 1200/1600 -> {levels_used} distinct display values")

    counts = histogram(image)
    peak = max(range(len(counts)), key=lambda i: counts[i])
    print("\nHistogram (16 bins of 256)")
    for i, count in enumerate(counts):
        bar = "#" * (count * 40 // max(counts))
        print(f"  {i * 256:>4}-{i * 256 + 255:>4}  {count:>5}  {bar}")
    print(f"  dominant bin: {peak * 256}-{peak * 256 + 255}")

    mask = make_mask(image, 800)
    labels, count_bfs = label_components(mask)
    other_labels, count_uf = label_components_union_find(mask)
    assert count_bfs == count_uf, "BFS and union-find disagree on component count"

    print(f"\nBright structures (threshold >= 800): {count_bfs} components")
    print(f"  {'id':>2}  {'area':>4}  {'bbox':<16} {'mean':>8}  {'perimeter':>9}")
    for label in range(1, count_bfs + 1):
        stats = component_stats(labels, label, image)
        bx0, by0, bx1, by1 = stats["bbox"]
        box = f"({bx0},{by0})-({bx1},{by1})"
        print(
            f"  {label:>2}  {stats['area']:>4}  {box:<16} "
            f"{stats['mean']:>8.1f}  {stats['perimeter']:>9}"
        )

    same = sorted(s["area"] for s in (component_stats(labels, i, image) for i in range(1, count_bfs + 1)))
    other = sorted(
        s["area"] for s in (component_stats(other_labels, i, image) for i in range(1, count_uf + 1))
    )
    print(f"  BFS and union-find areas agree: {same == other}")

    flat = flatten(image)
    runs = rle_encode(flat)
    assert rle_decode(runs) == flat, "RLE round trip lost pixels"
    intensity_ratio = len(flat) / len(runs)

    mask_flat = [1 if value >= 800 else 0 for value in flat]
    mask_runs = rle_encode(mask_flat)
    assert rle_decode(mask_runs) == mask_flat, "mask RLE round trip lost pixels"
    mask_ratio = len(mask_flat) / len(mask_runs)

    print(f"\nRLE on intensities: {len(flat):,} -> {len(runs):,} runs ({intensity_ratio:.1f}:1)")
    print(f"RLE on binary mask: {len(flat):,} -> {len(mask_runs):,} runs ({mask_ratio:.1f}:1)")
    print("Both round trips lossless: True")

    mean, std = welford(flat)
    print(f"Streaming mean {mean:.1f}, standard deviation {std:.1f}  ({len(flat):,} pixels)")

    print(f"\nSlice size: {width}x{height} = {width * height:,} pixels")


if __name__ == "__main__":
    main()
