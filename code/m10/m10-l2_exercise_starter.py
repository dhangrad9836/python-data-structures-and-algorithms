"""Starter: longest bounded-dose window and rolling maxima."""

DOSE = [1.2, 0.8, 1.5, 0.0, 2.1, 1.4, 0.6, 1.0]
LIMIT = 3.5


def longest_under(values, limit):
    """Return (length, start) of the longest window with sum <= limit."""
    best_len = 0
    best_start = 0
    # Two pointers here.
    return best_len, best_start


def window_max(values, k):
    """Return the maximum of every window of size k."""
    return []


if __name__ == "__main__":
    length, start = longest_under(DOSE, LIMIT)
    print("longest:", length, "hours from index", start)
    print("maxima:", window_max(DOSE, 3))
