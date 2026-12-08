"""Word-level edit distance between two drafts of the same report."""

DRAFT = "Axial T2 images demonstrate a focal hyperintense lesion in the right frontal lobe"
FINAL = "Axial T2 images show a focal hyperintense lesion in the right frontal white matter"


def edit_table(a: list[str], b: list[str]) -> list[list[int]]:
    """dp[i][j] = edits to turn a[:i] into b[:j]."""
    rows, cols = len(a) + 1, len(b) + 1
    dp = [[0] * cols for _ in range(rows)]
    for i in range(rows):
        dp[i][0] = i                     # delete every draft word
    for j in range(cols):
        dp[0][j] = j                     # insert every final word
    for i in range(1, rows):
        for j in range(1, cols):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(
                    dp[i - 1][j],            # delete a draft word
                    dp[i][j - 1],            # insert a final word
                    dp[i - 1][j - 1],        # substitute one word
                )
    return dp


def edit_script(a: list[str], b: list[str], dp: list[list[int]]) -> list[tuple[str, str, str]]:
    """Walk the table backwards; each step is one decision."""
    ops: list[tuple[str, str, str]] = []
    i, j = len(a), len(b)
    while i > 0 or j > 0:
        if i > 0 and j > 0 and a[i - 1] == b[j - 1]:
            ops.append(("keep", a[i - 1], b[j - 1]))
            i, j = i - 1, j - 1
        elif i > 0 and j > 0 and dp[i][j] == dp[i - 1][j - 1] + 1:
            ops.append(("sub", a[i - 1], b[j - 1]))
            i, j = i - 1, j - 1
        elif i > 0 and dp[i][j] == dp[i - 1][j] + 1:
            ops.append(("delete", a[i - 1], ""))
            i -= 1
        else:
            ops.append(("insert", "", b[j - 1]))
            j -= 1
    return list(reversed(ops))


if __name__ == "__main__":
    a, b = DRAFT.split(), FINAL.split()
    dp = edit_table(a, b)
    ops = edit_script(a, b, dp)

    print("DRAFT:", DRAFT)
    print("FINAL:", FINAL)
    print()
    print(f"distance: {dp[-1][-1]} edits across {max(len(a), len(b))} words")
    print()
    for kind, old, new in ops:
        if kind == "sub":
            print(f"  ~ {old} -> {new}")
        elif kind == "delete":
            print(f"  - {old}")
        elif kind == "insert":
            print(f"  + {new}")
    kept = sum(1 for kind, _, _ in ops if kind == "keep")
    print()
    print(f"{kept} kept, {len(ops) - kept} changed")
    print("similarity:", round(1 - dp[-1][-1] / max(len(a), len(b)), 2))
