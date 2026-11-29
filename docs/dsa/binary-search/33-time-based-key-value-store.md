# 981. Time Based Key-Value Store

- **Pattern:** Hash Map + Binary Search on Timestamps
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/time-based-key-value-store/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=fu2cD_6E8Hw)

## Problem Idea

Design a `TimeMap` supporting:
- `set(key, value, timestamp)` (timestamps are strictly increasing per call)
- `get(key, timestamp)`: return the value associated with the **largest** `prev_timestamp <= timestamp` for `key`, or `""` if none exists.

---

## Intuition & Approaches

Because timestamps arrive in strictly increasing order, `store[key]` is an **already-sorted list** of `(value, timestamp)` pairs!
- `set`: simply `.append((value, timestamp))` in `O(1)`.
- `get`: binary search `store[key]` for the rightmost entry with `ts <= timestamp` in `O(log n)`.

::: details Optimal Python Solution — Time: O(1) set, O(log n) get, Space: O(n)
```python
from collections import defaultdict


class TimeMap:
    def __init__(self) -> None:
        self.store: dict[str, list[tuple[str, int]]] = defaultdict(list)

    def set(self, key: str, value: str, timestamp: int) -> None:
        self.store[key].append((value, timestamp))

    def get(self, key: str, timestamp: int) -> str:
        entries = self.store.get(key, [])
        res = ""
        left, right = 0, len(entries) - 1

        while left <= right:
            mid = (left + right) // 2
            val, ts = entries[mid]
            if ts <= timestamp:
                res = val
                left = mid + 1
            else:
                right = mid - 1

        return res
```

**FDE Connection:** Time-versioned lookups appear everywhere in feature stores, config snapshots, and audit-time document queries.
:::
