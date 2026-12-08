export default {
  id: "m02",
  number: 2,
  title: "Arrays & Strings: The Image Grid",
  tagline:
    "The 512 × 512 matrix is the most important data structure in imaging. Learn what it costs to store, copy and query.",
  hours: 7,
  theme:
    "Every image you have ever loaded is a two-dimensional array, and every ROI statistic is a query against it. Knowing the cost of the grid is knowing the cost of the viewer.",
  prereqs:
    "Module 1 (growth rates) or a willingness to accept that nested loops multiply. Comfort with Python lists.",
  objectives: [
    "Explain how a Python list stores elements and why append is amortised O(1) while insert at the front is O(n).",
    "Represent an image as a list of rows, index it correctly, and transpose or flatten it without losing your place.",
    "Build an integral image and answer any rectangle sum with four lookups.",
    "Parse DICOM-style tag lines and scan report text with a sliding window in O(n).",
  ],
  lessons: [
    {
      id: "m02-l1",
      title: "The Image Grid Is a Dynamic Array",
      minutes: 30,
      summary:
        "Slots, capacity, doubling and the amortised cost that makes `append` look free.",
      body: [
        {
          t: "p",
          text: "A 512 × 512 image is 262,144 pixels. A 200-slice series is 52 million. Somebody has to hold all of that in memory while the radiologist scrolls, and the container is almost always an array  -  in Python, a list of rows, where each row is itself a list. Understanding that container is the difference between code that scrolls smoothly and code that stutters every time a slice arrives.",
        },
        { t: "h", text: "What a list really is" },
        {
          t: "p",
          text: "A Python list is a dynamic array: one contiguous block of slots, plus a size counter, plus some spare capacity at the end. `items[300]` does not search; it computes an address and reads it, which is why indexing is O(1) and why the elements must be the same width  -  in CPython they are all pointers to objects, so any type fits in a slot.",
        },
        {
          t: "p",
          text: "When the block is full and you append, the list allocates a bigger block  -  roughly double  -  copies the live elements across, and continues. That copy is O(n), but it happens after n appends have already been paid for, so the **average** cost per append stays constant. That is what *amortised* means: not every operation is cheap, but the sequence is.",
        },
        {
          t: "table",
          head: ["Operation", "Cost", "What happens"],
          rows: [
            ["`items[i]`", "O(1)", "address arithmetic"],
            ["`items.append(x)`", "O(1) amortised", "write, occasional double-and-copy"],
            ["`items.pop()`", "O(1)", "size decrements"],
            ["`items.insert(0, x)`", "O(n)", "every later element shifts"],
            ["`items.remove(x)`", "O(n)", "search, then shift"],
            ["`items[a:b]`", "O(b − a)", "copies the range"],
            ["`x in items`", "O(n)", "linear scan"],
          ],
        },
        {
          t: "p",
          text: "Capacity and size are different numbers, and the gap is memory you have already paid for. A list with 4,000 elements at capacity 4,096 holds 96 unused pointers, which is trivial. The real cost is the copy at the moment of growth: a 4,000-row list being doubled allocates 8,000 slots and copies 4,000 references in one pause. If the protocol tells you the final count, preallocating with `[None] * 4000` removes that pause, at the price of being wrong when the protocol changes.",
        },
        {
          t: "p",
          text: "Amortised does not mean fast. The single append that triggers a growth on a ten-million-element list still copies ten million references, and an interactive viewer will drop a frame. That is why latency-sensitive code sometimes preallocates, and why `pop(0)` - which shifts every remaining element - is worth replacing with `collections.deque` when the queue gets long.",
        },
        {
          t: "note",
          kind: "mri",
          title: "Slices arrive one at a time",
          text: "A viewer does not know the final slice count when the first image arrives. It appends as the scanner sends. That is exactly the workload dynamic arrays are built for  -  and exactly why `insert(0, ...)` in a per-slice loop is a performance bug worth catching in review.",
        },
        { t: "h", text: "Build one, and watch it grow" },
        {
          t: "p",
          text: "The class below keeps a fixed block of slots and doubles it when full. Three appends in ten trigger a resize, and the capacity goes 2 → 4 → 8 → 16. The `resizes` counter is the evidence for the amortised argument: growing from 2 to 16 took three copies, not ten.",
        },
        {
          t: "p",
          text: "The insertion method shows the other side of the trade. `insert(0, 99)` moves every existing element one slot to the right. On ten slices that is nothing; on 4,000 slices in a loop it is 8 million moves, and the fix is not a faster loop but a different structure  -  a deque, or building the list in the right order in the first place.",
        },
        {
          t: "code",
          filename: "resize_trace.txt",
          code: `append  3: size  3, capacity  4  <- resize
append  5: size  5, capacity  8  <- resize
append  9: size  9, capacity 16  <- resize

resizes while appending 10 items: 3`,
          caption:
            "Three copies for ten appends. Doubling is why the total copy work stays proportional to n.",
        },
        {
          t: "p",
          text: "Read the implementation with the resize trace next to it. Then change the growth factor from 2 to 1.5 and count the resizes; the structure still works, it just copies more often. Real implementations make this trade with real numbers, and now you know where the numbers come from.",
        },
      ],
      code: {
        filename: "dynamic_array.py",
        caption:
          "A list written by hand: slots, size, doubling, and the shift inside insert.",
        source: String.raw`"""dynamic_array.py  -  a list that grows itself, with the resizes on show.

Python lists are dynamic arrays. This is the same structure written by hand so
the doubling, the copy and the amortised O(1) append stop being folklore.

Run: python dynamic_array.py
"""

from __future__ import annotations


class DynamicArray:
    """A fixed-size block of slots plus a size counter."""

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
        if not 0 <= index < self._size:
            raise IndexError(f"index {index} outside 0..{self._size - 1}")
        value = self._slots[index]
        assert value is not None
        return value

    def append(self, value: int) -> None:
        """O(1) amortised: two appends in three cost one slot assignment."""
        if self._size == self.capacity:
            self._resize(self.capacity * 2)
        self._slots[self._size] = value
        self._size += 1

    def insert(self, index: int, value: int) -> None:
        """O(n): everything to the right of the gap has to move."""
        if not 0 <= index <= self._size:
            raise IndexError("insert index out of range")
        if self._size == self.capacity:
            self._resize(self.capacity * 2)
        for i in range(self._size, index, -1):
            self._slots[i] = self._slots[i - 1]
        self._slots[index] = value
        self._size += 1

    def pop(self) -> int:
        """O(1): shrink the size, clear the slot, return the old tail."""
        if self._size == 0:
            raise IndexError("pop from empty array")
        self._size -= 1
        value = self._slots[self._size]
        self._slots[self._size] = None
        assert value is not None
        return value

    def _resize(self, new_capacity: int) -> None:
        """Copy every live element into the bigger block: O(n)."""
        new_slots: list[int | None] = [None] * new_capacity
        for i in range(self._size):
            new_slots[i] = self._slots[i]
        self._slots = new_slots
        self.resizes += 1

    def values(self) -> list[int]:
        return [self[i] for i in range(self._size)]


def main() -> None:
    slices = DynamicArray()

    print("appending 10 slice numbers")
    for number in range(1, 11):
        before = slices.capacity
        slices.append(number)
        if slices.capacity != before:
            print(f"  append {number:>2}: size {len(slices):>2}, capacity {slices.capacity:>2}  <- resize")
        else:
            print(f"  append {number:>2}: size {len(slices):>2}, capacity {slices.capacity:>2}")

    print(f"\nresizes while appending 10 items: {slices.resizes}")

    slices.insert(0, 99)
    print("after insert(0, 99):", slices.values()[:6], "...")
    print("popped from the tail:", slices.pop())
    print("size now:", len(slices), "capacity now:", slices.capacity)


if __name__ == "__main__":
    main()
`,
      },
      quiz: [
        {
          q: "Why is appending n items to a dynamic array O(n) in total, even though some appends copy the whole block?",
          options: [
            "Because the copies are done by the operating system.",
            "Because the capacity doubles, so the total copied work is bounded by about 2n.",
            "Because Python pre-allocates one million slots at import time.",
            "Because append never copies; only insert copies.",
          ],
          answer: 1,
          why: "Each resize copies the current size into a block twice as large. Summed over all resizes that is 1 + 2 + 4 + … + n < 2n copies for n appends, so the amortised cost per append is constant.",
        },
        {
          q: "What does `items.insert(0, x)` cost on a list of n elements?",
          options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
          answer: 2,
          why: "Elements are stored contiguously, so making room at the front requires shifting every existing element one slot right. That is one move per element.",
        },
        {
          q: "You have 4,000 slices arriving and need each new one placed at the front. What is the sensible structure?",
          options: [
            "A Python list with `insert(0, slice)` for each arrival.",
            "A `collections.deque` with `appendleft`, or append and reverse once at the end.",
            "A dict keyed by slice number.",
            "A string that grows with `+=`.",
          ],
          answer: 1,
          why: "A deque is built for O(1) insertion at both ends. Appending and reversing once at the end is also O(n) total. Repeated `insert(0, ...)` is O(n²)  -  8 million shifts for 4,000 slices.",
        },
      ],
      exercise: {
        title: "Add remove and extend to the dynamic array",
        prompt:
          "Two methods are missing from the class. `remove(index)` must shift the tail left and return the removed value; `extend(values)` must append a whole batch, growing at most as often as necessary. Keep the capacity rule  -  double when full  -  so you can predict the final capacity before you run it.",
        tasks: [
          "Implement `remove(index)` with the left shift, then clear the vacated slot so the array does not keep a stale reference.",
          "Implement `extend(values)` by growing until the batch fits, then writing the values in order.",
          "Predict the capacity after 1,004 appends starting from capacity 2. Then run it and check your prediction.",
        ],
        starter: String.raw`"""Exercise starter: add remove() and extend() to the dynamic array.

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
`,
        solution: String.raw`"""Exercise solution: remove() and extend() on the dynamic array.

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
`,
        expected:
          "after extend: [1, 2, 3, 4] capacity 4\nremoved: 2\nvalues: [1, 3, 4]\ncapacity after 1,004 appends: 1024\nresizes: 9",
      },
      takeaways: [
        "A Python list is a contiguous block of slots with spare capacity; indexing is O(1).",
        "Doubling gives amortised O(1) append: total copy work across n appends is below 2n.",
        "Anything that shifts the tail  -  insert at the front, remove from the middle  -  is O(n).",
        "Choose a structure by where the inserts and removals happen, not by what looks familiar.",
      ],
    },
    {
      id: "m02-l2",
      title: "Rows, Columns and the Integral Image",
      minutes: 35,
      summary:
        "Index a matrix without mixing up x and y, then buy O(1) rectangle sums with one prefix table.",
      body: [
        {
          t: "p",
          text: "A radiologist drags a circular ROI across a 512 × 512 image and the mean intensity updates live. The obvious implementation sums every pixel inside the rectangle on every mouse move: 10,000 additions for a 100 × 100 box, several times a second. It works. It is also the reason the viewer fans spin up on a laptop, and there is a data structure that makes the whole thing disappear.",
        },
        { t: "h", text: "A matrix is a list of rows" },
        {
          t: "p",
          text: "Python has no built-in matrix, so we build one from lists: `grid[y][x]`, where the outer list holds rows and each row holds one row of pixels. The convention is **row-major**, which means the row index comes first. DICOM stores pixel data the same way, one row after another, so the layout matches the file.",
        },
        {
          t: "note",
          kind: "warn",
          title: "grid[x][y] will not raise",
          text: "If the image is square, swapping the indices produces a perfectly valid lookup of the wrong pixel. You get a transposed ROI, a mean that looks plausible, and no exception. Name your variables `x` and `y` and write `grid[y][x]` every time; a wrong answer is worse than a crash.",
        },
        {
          t: "p",
          text: "Three operations you will use constantly: indexing `grid[y][x]`, slicing a row `grid[y][x0:x1]`, and transposing with `zip(*grid)`. Slicing copies, so a row slice is O(width) even though it looks like a view. Flattening a 512 × 512 image with a nested comprehension allocates a new 262,144-element list  -  cheap once, expensive in a redraw loop.",
        },
        {
          t: "p",
          text: "`zip(*grid)` is worth remembering: it turns rows into columns, which is how you iterate over a column without writing `grid[y][x]` inside a loop over y. The star unpacks the outer list into arguments, and `zip` stops at the shortest row, so ragged matrices silently truncate.",
        },
        { t: "h", text: "Prefix sums: pay once, query forever" },
        {
          t: "p",
          text: "Build a table `prefix` with one extra row and column of zeros, where `prefix[y][x]` is the sum of every pixel in `grid[0:y][0:x]`. The recurrence is one line: the sum of the block above, plus the running sum of the current row. That build is O(rows × cols).",
        },
        {
          t: "p",
          text: "After that, the sum of any rectangle is four lookups: the whole block up to the bottom-right corner, minus the strip above, minus the strip to the left, plus the corner you subtracted twice. This is inclusion–exclusion, and it is the same formula whether the rectangle is 3 × 3 or 512 × 512.",
        },
        {
          t: "code",
          filename: "inclusion_exclusion.txt",
          code: `sum(x0, y0, x1, y1) =
    prefix[y1][x1]
  - prefix[y0][x1]
  - prefix[y1][x0]
  + prefix[y0][x0]`,
          caption:
            "Four array reads per query. The padding row and column are what let x0 = 0 or y0 = 0 work without a special case.",
        },
        {
          t: "note",
          kind: "mri",
          title: "The price of an edit",
          text: "A prefix table is a snapshot. Change one pixel  -  a bad detector, a correction, a mask edit  -  and every prefix cell below and to the right of it is stale. On a 512 × 512 image that is up to 262,144 cells to repair. Prefix sums are for read-heavy data; editing pixel by pixel needs a different structure.",
        },
        {
          t: "p",
          text: "The program builds a 16 × 16 phantom with a bright 5 × 5 lesion, prints it as characters so you can see the shape, then answers three ROI queries from one table. Check the lesion sum: 25 pixels × 3,200 = 80,000. If your mental arithmetic and the table disagree, the table is right.",
        },
        {
          t: "p",
          text: "The table costs memory: 513 x 513 integers for a 512 x 512 image, plus the integer objects they point at. That is cheap next to the image and ruinous if you build one per slice inside a scrolling loop. Build it once per image and reuse it for every ROI.",
        },
        {
          t: "p",
          text: "One more thing the table cannot do: max and min. Prefix sums are additive, so they can only answer questions that decompose by addition. A maximum over a rectangle still needs a scan, which is why the exercise asks you to feel that cost rather than hide it.",
        },
      ],
      code: {
        filename: "integral_image.py",
        caption:
          "The phantom, its integral image, and the four-lookup query. The strip check at the end proves the table partitions the image correctly.",
        source: String.raw`"""integral_image.py  -  a 16 x 16 phantom and an integral image.

One pass over the pixels buys an O(1) sum for any rectangle, which is exactly
what a viewer needs when the radiologist drags an ROI across the image.

Run: python integral_image.py
"""

from __future__ import annotations

SIZE = 16


def build_phantom() -> list[list[int]]:
    """Bright 5 x 5 lesion at (6, 5), on a smooth gradient background."""
    grid: list[list[int]] = []
    for y in range(SIZE):
        row: list[int] = []
        for x in range(SIZE):
            row.append(80 + (x * 3 + y * 5) % 40)
        grid.append(row)

    for y in range(5, 10):
        for x in range(6, 11):
            grid[y][x] = 3200
    return grid


def show(grid: list[list[int]]) -> None:
    """Two characters per pixel: bright, soft tissue, air."""
    for row in grid:
        print("".join("##" if v >= 3000 else "++" if v >= 200 else ".." for v in row))


def build_integral(grid: list[list[int]]) -> list[list[int]]:
    """prefix[y][x] = sum of grid[0:y][0:x]. Padded by one row and column."""
    height = len(grid)
    width = len(grid[0])
    prefix = [[0] * (width + 1) for _ in range(height + 1)]
    for y in range(height):
        row_sum = 0
        for x in range(width):
            row_sum += grid[y][x]
            prefix[y + 1][x + 1] = prefix[y][x + 1] + row_sum
    return prefix


def roi_sum(prefix: list[list[int]], x0: int, y0: int, x1: int, y1: int) -> int:
    """Inclusion-exclusion: whole block, minus two strips, plus the corner."""
    return prefix[y1][x1] - prefix[y0][x1] - prefix[y1][x0] + prefix[y0][x0]


def main() -> None:
    grid = build_phantom()
    print("phantom (## bright lesion, ++ tissue, .. air)\n")
    show(grid)

    prefix = build_integral(grid)

    lesion = roi_sum(prefix, 6, 5, 11, 10)
    tissue = roi_sum(prefix, 0, 0, 5, 5)
    full = roi_sum(prefix, 0, 0, SIZE, SIZE)

    print(f"\nlesion ROI  sum {lesion:>6,}  mean {lesion / 25:>8.1f}")
    print(f"corner ROI  sum {tissue:>6,}  mean {tissue / 25:>8.1f}")
    print(f"whole image sum {full:>6,}")
    print(f"strip check (lesion + rest == whole): {lesion + roi_sum(prefix, 0, 0, 6, 16) + roi_sum(prefix, 11, 0, 16, 16) + roi_sum(prefix, 6, 0, 11, 5) + roi_sum(prefix, 6, 10, 11, 16) == full}")
    print(f"\nprefix table is {len(prefix)} x {len(prefix[0])} = {len(prefix) * len(prefix[0])} cells")


if __name__ == "__main__":
    main()
`,
      },
      quiz: [
        {
          q: "In row-major storage, which expression reads the pixel at column 7, row 3?",
          options: ["`grid[7][3]`", "`grid[3][7]`", "`grid[3 * 7]`", "`grid[7 * 3]`"],
          answer: 1,
          why: "Rows come first: `grid[row][column]`, so row 3 then column 7. On a square image the wrong order still returns a number, which is what makes this bug expensive.",
        },
        {
          q: "What does an integral image buy you?",
          options: [
            "O(1) rectangle sums after an O(rows × cols) build.",
            "O(1) rectangle maximum after a linear build.",
            "Half the memory of the original image.",
            "Faster pixel-by-pixel editing.",
          ],
          answer: 0,
          why: "The table stores cumulative sums, so any rectangle sum is four lookups. It cannot answer max or min (those do not decompose by addition), it uses more memory, and editing a pixel invalidates part of the table.",
        },
        {
          q: "Why does the prefix table have one extra row and column?",
          options: [
            "To store the image dimensions.",
            "So rectangles that start at the edge need no special case.",
            "Because Python lists start at index 1.",
            "To make the table square.",
          ],
          answer: 1,
          why: "A zero row at the top and a zero column at the left mean `prefix[0][x]` and `prefix[y][0]` are valid zeros, so the same four-lookup formula works for every rectangle including one touching the border.",
        },
      ],
      exercise: {
        title: "Mean, max and the true cost of an edit",
        prompt:
          "The integral image answers sums, and sums give means. It cannot answer maxima, which is exactly the point: some queries do not decompose. Add a mean that uses the table, a max that scans the rectangle, and a count of how many prefix cells become stale when a single pixel changes. That last number is why prefix tables are for read-heavy data.",
        tasks: [
          "Implement `roi_mean` using `roi_sum` divided by the pixel count. Remember that `x1` and `y1` are exclusive.",
          "Implement `roi_max` with a scan. Explain in a comment why the prefix table cannot help.",
          "Implement `cells_invalidated(x, y)`: a prefix cell `prefix[i][j]` includes pixel (x, y) when `i > y` and `j > x`.",
        ],
        starter: String.raw`"""Exercise starter: mean, max and the cost of one edited pixel.

Run: python exercise_starter.py
"""

from __future__ import annotations

SIZE = 16
ROI = (6, 5, 11, 10)


def build_phantom() -> list[list[int]]:
    grid: list[list[int]] = []
    for y in range(SIZE):
        row: list[int] = []
        for x in range(SIZE):
            row.append(80 + (x * 3 + y * 5) % 40)
        grid.append(row)
    for y in range(5, 10):
        for x in range(6, 11):
            grid[y][x] = 3200
    return grid


def build_integral(grid: list[list[int]]) -> list[list[int]]:
    height, width = len(grid), len(grid[0])
    prefix = [[0] * (width + 1) for _ in range(height + 1)]
    for y in range(height):
        row_sum = 0
        for x in range(width):
            row_sum += grid[y][x]
            prefix[y + 1][x + 1] = prefix[y][x + 1] + row_sum
    return prefix


def roi_sum(prefix: list[list[int]], x0: int, y0: int, x1: int, y1: int) -> int:
    return prefix[y1][x1] - prefix[y0][x1] - prefix[y1][x0] + prefix[y0][x0]


def roi_mean(prefix: list[list[int]], roi: tuple[int, int, int, int]) -> float:
    # TODO: sum / number of pixels (careful: x1 and y1 are exclusive)
    return 0.0


def roi_max(grid: list[list[int]], roi: tuple[int, int, int, int]) -> int:
    # TODO: the maximum cannot come from a prefix table; scan the rectangle
    return 0


def cells_invalidated(x: int, y: int) -> int:
    """How many prefix cells change when grid[y][x] changes."""
    # TODO: every prefix cell below and to the right of (x, y)
    return 0


grid = build_phantom()
prefix = build_integral(grid)
print("ROI mean:", roi_mean(prefix, ROI))
print("ROI max:", roi_max(grid, ROI))
print("prefix cells invalidated by editing one pixel:", cells_invalidated(6, 5))
`,
        solution: String.raw`"""Exercise solution: mean, max and the cost of one edited pixel.

Run: python exercise_solution.py
"""

from __future__ import annotations

SIZE = 16
ROI = (6, 5, 11, 10)


def build_phantom() -> list[list[int]]:
    grid: list[list[int]] = []
    for y in range(SIZE):
        row: list[int] = []
        for x in range(SIZE):
            row.append(80 + (x * 3 + y * 5) % 40)
        grid.append(row)
    for y in range(5, 10):
        for x in range(6, 11):
            grid[y][x] = 3200
    return grid


def build_integral(grid: list[list[int]]) -> list[list[int]]:
    height, width = len(grid), len(grid[0])
    prefix = [[0] * (width + 1) for _ in range(height + 1)]
    for y in range(height):
        row_sum = 0
        for x in range(width):
            row_sum += grid[y][x]
            prefix[y + 1][x + 1] = prefix[y][x + 1] + row_sum
    return prefix


def roi_sum(prefix: list[list[int]], x0: int, y0: int, x1: int, y1: int) -> int:
    return prefix[y1][x1] - prefix[y0][x1] - prefix[y1][x0] + prefix[y0][x0]


def roi_mean(prefix: list[list[int]], roi: tuple[int, int, int, int]) -> float:
    x0, y0, x1, y1 = roi
    return roi_sum(prefix, x0, y0, x1, y1) / ((x1 - x0) * (y1 - y0))


def roi_max(grid: list[list[int]], roi: tuple[int, int, int, int]) -> int:
    """Prefix sums add; they cannot answer min or max."""
    x0, y0, x1, y1 = roi
    best = grid[y0][x0]
    for y in range(y0, y1):
        for x in range(x0, x1):
            best = max(best, grid[y][x])
    return best


def cells_invalidated(x: int, y: int) -> int:
    """How many prefix cells change when grid[y][x] changes.

    prefix[i][j] holds grid[0:i][0:j], so it includes (x, y) when i > y and
    j > x. That is (SIZE - y) rows of the table times (SIZE - x) columns.
    """
    return (SIZE - y) * (SIZE - x)


grid = build_phantom()
prefix = build_integral(grid)
print("ROI mean:", roi_mean(prefix, ROI))
print("ROI max:", roi_max(grid, ROI))
print("prefix cells invalidated by editing one pixel:", cells_invalidated(6, 5))
print("prefix cells in the whole table:", (SIZE + 1) ** 2)
`,
        expected:
          "ROI mean: 3200.0\nROI max: 3200\nprefix cells invalidated by editing one pixel: 110\nprefix cells in the whole table: 289",
      },
      takeaways: [
        "Store images row-major and always index `grid[y][x]`; a swapped index on a square image is a silent wrong answer.",
        "An integral image is one extra table and one linear build for O(1) rectangle sums.",
        "Inclusion–exclusion needs four corners, and the zero padding removes edge special cases.",
        "Additive queries (sum, mean) fit prefix sums; max, min and edits do not.",
      ],
    },
    {
      id: "m02-l3",
      title: "Strings, Reports and Sliding Windows",
      minutes: 30,
      summary:
        "Why `+=` in a loop is quadratic, how to parse a DICOM tag line, and the two-pointer window that scans text in one pass.",
      body: [
        {
          t: "p",
          text: "The report is a string. The protocol name is a string. The accession number, the UID, the patient name  -  all strings. Text is the part of imaging informatics that nobody warns you about, and Python's string type has one sharp edge that catches almost everyone: strings are immutable, so every modification builds a new one.",
        },
        { t: "h", text: "Strings are arrays of characters, frozen" },
        {
          t: "p",
          text: "Indexing is O(1). Slicing is O(k) because it copies. Concatenating two strings copies both, so `s += chunk` inside a loop copies the accumulated text on every iteration: 1 + 2 + 3 + … + n characters, which is O(n²). On a 200-character report nobody notices. On a 10 MB audit log, everybody notices.",
        },
        {
          t: "code",
          filename: "join_not_plus.py",
          code: String.raw`# quadratic: each += copies everything built so far
report = ""
for line in lines:
    report += line + "\n"

# linear: one buffer, one join at the end
parts: list[str] = []
for line in lines:
    parts.append(line)
report = "\n".join(parts)`,
          caption:
            "`join` allocates the final string once. This is the single most common string optimisation in Python.",
        },
        {
          t: "p",
          text: "Parsing a DICOM tag line is a good small exercise because the format is fixed and unforgiving. A line like `(0010,0010) PN 19800101 DOE^JANE` has a tag, a value representation, a date and a value. `split(\" \", 1)` separates the tag from the rest, `split()` handles the whitespace, and the value is the last field. No regex, no library  -  and you can see exactly what each step costs.",
        },
        {
          t: "note",
          kind: "tip",
          title: "Prefer partition when the separator is known",
          text: "`line.partition(\"=\")` returns three pieces and never raises. `split(\"=\")` returns a list whose length depends on the data, so unpacking it can fail on a malformed line. In a parser fed by other systems, the version that cannot raise is usually the right one.",
        },
        { t: "h", text: "The sliding window" },
        {
          t: "p",
          text: "Finding the longest substring with no repeated character looks like it needs a nested loop: try every start, extend every end. That is O(n²) and completely unnecessary. Keep a window `[left, right]` and a set of what is inside it. Move `right` forward one character at a time; if the new character is already inside, move `left` forward until it is not. Each character enters the window once and leaves once, so the total work is O(n).",
        },
        {
          t: "p",
          text: "This is the same shape as the problem of finding the longest stretch of a worklist with at most two protocols, or the busiest 30-minute window of arrivals. The window is a data structure: two indices plus a count map. When people say *two pointers*, this is what they mean.",
        },
        {
          t: "p",
          text: "One more trap: `str` and `bytes` are different types with the same indexing rules. DICOM headers are bytes; report text is a string. Decoding bytes to text is O(n) and happens once, but doing it inside a per-character loop turns a linear parse into a quadratic one. Decode at the boundary, then work in text.",
        },
        {
          t: "note",
          kind: "mri",
          title: "RLE is real, not a toy",
          text: "DICOM defines RLE Lossless as a transfer syntax: each row of pixels is stored as runs of a repeated byte. A phantom or a mask compresses enormously; a noisy anatomical image barely compresses at all. The encoder is twelve lines, and the compression ratio tells you which kind of image you have.",
        },
        {
          t: "p",
          text: "Run-length encoding is the simplest possible compressor and a good test of your string and list discipline: encode `[0, 0, 0, 7, 7]` as `3:0 2:7`, then decode it and assert the round trip is equal. If the decoder disagrees with the encoder, you have a bug in one of them, and the assertion tells you immediately.",
        },
        {
          t: "p",
          text: "The program below does all three jobs on data small enough to check by eye: a tag line, a report, and one row of pixels. Change the report text and predict the longest window before you run it. That prediction is the skill this lesson is really teaching.",
        },
      ],
      code: {
        filename: "report_windows.py",
        caption:
          "The window advances two indices and never rescans. The RLE round trip is an assertion you can trust.",
        source: String.raw`"""report_windows.py  -  strings as sequences, and the sliding window.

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
`,
      },
      quiz: [
        {
          q: "Why is `s += chunk` inside a loop O(n²) for n characters?",
          options: [
            "Because Python strings are immutable, so each += copies the accumulated text.",
            "Because += always allocates a new list.",
            "Because the string hash is recomputed on every write.",
            "It is O(n); the loop is fine.",
          ],
          answer: 0,
          why: "Each concatenation builds a new string containing everything so far plus the chunk. Summing 1 + 2 + … + n gives quadratic work. Collect chunks in a list and `\"\".join(parts)` once.",
        },
        {
          q: "In the longest-unique-substring window, why is the total work O(n) despite the inner `while` loop?",
          options: [
            "The inner loop never runs more than twice.",
            "Each character enters the window once and leaves it at most once, so the two indices advance at most 2n times in total.",
            "Because sets are O(1), all loops are O(n).",
            "It is actually O(n²); the inner loop rescans.",
          ],
          answer: 1,
          why: "`right` only moves forward and `left` only moves forward. Across the whole scan, neither index passes n, so the total number of inner-loop iterations is bounded by n. A nested loop whose inner index never resets is linear.",
        },
        {
          q: "What does RLE compression ratio tell you about an image?",
          options: [
            "Its signal-to-noise ratio.",
            "How repetitive adjacent pixels are  -  masks and phantoms compress well, anatomical noise does not.",
            "The number of slices in the series.",
            "The window width used for display.",
          ],
          answer: 1,
          why: "RLE replaces runs of identical values with a count. Smooth synthetic regions and binary masks have long runs; textured anatomy has short ones. The ratio is a cheap, crude measure of local redundancy.",
        },
      ],
      exercise: {
        title: "Longest two-protocol stretch, and an RLE round trip",
        prompt:
          "A scheduler wants to batch consecutive cases that use at most two protocols. That is the same sliding window as the lesson, with protocol names instead of characters and a count map instead of a set. Then finish the RLE check: encode a row of 12-bit intensities, decode it, and prove nothing was lost.",
        tasks: [
          "Implement `longest_two_protocols` with a `left` index and a dict of counts. Shrink while the dict holds more than two keys.",
          "Return the actual slice of the worklist, not just its length.",
          "Run the encode/decode pair and confirm the round trip. Then make a row with no repeats and explain why RLE makes it longer.",
        ],
        starter: String.raw`"""Exercise starter: the longest worklist stretch with at most two protocols.

Run: python exercise_starter.py
"""

from __future__ import annotations

WORKLIST = ["AX T2", "AX T2", "AX T1", "AX T1", "SAG T2", "SAG T2", "SAG T2", "DWI", "DWI"]


def longest_two_protocols(worklist: list[str]) -> list[str]:
    """Longest slice of the worklist using at most two distinct protocols."""
    # TODO: grow the window with ` + "`right`" + String.raw`; while it holds more than two
    # distinct protocols, shrink it from ` + "`left`" + String.raw` and fix the counts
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
`,
        solution: String.raw`"""Exercise solution: the longest worklist stretch with at most two protocols.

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
`,
        expected:
          "longest two-protocol window: ['AX T1', 'AX T1', 'SAG T2', 'SAG T2', 'SAG T2'] length 5\nencoded: 4:512 6:4095 2:512\nround trip ok: True\ncompressed length: 18 for 12 pixels",
      },
      takeaways: [
        "Strings are immutable: build a list of parts and join once instead of `+=` in a loop.",
        "`split(sep, 1)` and `partition` are the honest ways to parse a fixed tag line.",
        "A sliding window is O(n) when both indices only move forward.",
        "RLE is twelve lines of code and a real DICOM transfer syntax; masks compress, anatomy does not.",
      ],
    },
  ],
  lab: {
    title: "Build an ROI analyser",
    brief:
      "Assemble the module: a 32 × 32 phantom with two lesions, one integral image, and a report that prints sum and mean for three regions. The starter runs but every mean is zero  -  finish `roi_mean`, then check the left lesion against the number you can compute by hand (36 pixels × 2,800).",
    steps: [
      {
        title: "Finish the mean",
        text: "Divide the rectangle sum by the number of pixels. The left lesion is 6 × 6, so its mean must be exactly 2,800.0 and its sum 100,800.",
      },
      {
        title: "Explain the background",
        text: "The background box has no lesion, so its mean should sit near the gradient's average. Predict the number, then check it.",
      },
      {
        title: "Break the table",
        text: "Change one pixel inside the left lesion and update the grid without rebuilding the prefix table. Show how far the wrong mean drifts, then rebuild and confirm it returns.",
      },
      {
        title: "Write the one-liner",
        text: "In your notes: when is an integral image the wrong tool? Answer in terms of edits, not speed.",
      },
    ],
    code: {
      filename: "lab_roi.py",
      caption:
        "The build and the queries are done. The mean is the TODO; everything else is a working analyser.",
      source: String.raw`"""Module 2 lab: an ROI analyser over a 32 x 32 phantom.

Build the image, build the integral image once, then answer three ROI queries
in constant time each. Finish the TODO and the report should match the
expected numbers in the lab notes.

Run: python lab_roi.py
"""

from __future__ import annotations

SIZE = 32

REGIONS = {
    "left lesion": (5, 6, 11, 12),
    "right lesion": (22, 20, 28, 26),
    "background": (0, 0, 8, 8),
}


def build_phantom() -> list[list[int]]:
    grid: list[list[int]] = []
    for y in range(SIZE):
        row: list[int] = []
        for x in range(SIZE):
            row.append(120 + (x * 2 + y) % 30)
        grid.append(row)

    for y in range(6, 12):
        for x in range(5, 11):
            grid[y][x] = 2800

    for y in range(20, 26):
        for x in range(22, 28):
            grid[y][x] = 1900
    return grid


def build_integral(grid: list[list[int]]) -> list[list[int]]:
    height, width = len(grid), len(grid[0])
    prefix = [[0] * (width + 1) for _ in range(height + 1)]
    for y in range(height):
        row_sum = 0
        for x in range(width):
            row_sum += grid[y][x]
            prefix[y + 1][x + 1] = prefix[y][x + 1] + row_sum
    return prefix


def roi_sum(prefix: list[list[int]], box: tuple[int, int, int, int]) -> int:
    x0, y0, x1, y1 = box
    return prefix[y1][x1] - prefix[y0][x1] - prefix[y1][x0] + prefix[y0][x0]


def roi_mean(prefix: list[list[int]], box: tuple[int, int, int, int]) -> float:
    x0, y0, x1, y1 = box
    # TODO: divide the sum by the number of pixels in the box
    return 0.0


def main() -> None:
    grid = build_phantom()
    prefix = build_integral(grid)

    print(f"{SIZE} x {SIZE} phantom, integral table {len(prefix)} x {len(prefix[0])}")
    print(f"{'region':<14}{'sum':>9}{'mean':>9}")
    for name, box in REGIONS.items():
        total = roi_sum(prefix, box)
        print(f"{name:<14}{total:>9,}{roi_mean(prefix, box):>9.1f}")

    print("\nOne query costs four lookups, whatever the box size.")


if __name__ == "__main__":
    main()
`,
    },
  },
};
