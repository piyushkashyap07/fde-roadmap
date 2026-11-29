# 435. Non-overlapping Intervals

- **Pattern:** Intervals (Greedy Keep Earliest End)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/non-overlapping-intervals/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=nONCGxWoUfM)

## Problem Idea

Given `intervals`, return the **minimum number of intervals to remove** so the remaining intervals are non-overlapping (touching boundaries like `[1, 2]` and `[2, 3]` do not overlap).

---

## Intuition & Approaches

Sort by `start` time. Track `prev_end = intervals[0][1]`:
- If `start >= prev_end`: no overlap → keep it (`prev_end = end`).
- If `start < prev_end`: overlap! Increment `removals += 1` and greedily **keep the interval that ends earlier** (`prev_end = min(prev_end, end)`), leaving maximum room for future intervals.

::: details Optimal Python Solution — Time: O(n log n), Space: O(1) extra
```python
class Solution:
    def eraseOverlapIntervals(self, intervals: list[list[int]]) -> int:
        intervals.sort()
        removals = 0
        prev_end = intervals[0][1]

        for start, end in intervals[1:]:
            if start >= prev_end:
                prev_end = end
            else:
                removals += 1
                prev_end = min(prev_end, end)

        return removals
```
:::
