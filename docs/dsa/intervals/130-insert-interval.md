# 57. Insert Interval

- **Pattern:** Intervals (Linear 3-Case Scan)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/insert-interval/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=A8NUOmlwOlM)

## Problem Idea

Given non-overlapping `intervals` sorted by start time and `newInterval`, insert `newInterval` (merging any overlaps) so the result remains sorted and non-overlapping.

---

## Intuition & Approaches

Walk `intervals[i]` handling three clean cases:
1. `newInterval[1] < intervals[i][0]`: `newInterval` sits strictly **before** `intervals[i]` → append `newInterval` and immediately return `res + intervals[i:]`.
2. `newInterval[0] > intervals[i][1]`: `newInterval` sits strictly **after** `intervals[i]` → append `intervals[i]`.
3. **Overlap:** merge into `newInterval = [min(start), max(end)]` (don't append yet—it might overlap subsequent intervals!).

::: details Optimal Python Solution — Time: O(n), Space: O(n) output
```python
class Solution:
    def insert(
        self, intervals: list[list[int]], newInterval: list[int]
    ) -> list[list[int]]:
        res: list[list[int]] = []

        for i, interval in enumerate(intervals):
            if newInterval[1] < interval[0]:
                res.append(newInterval)
                return res + intervals[i:]
            elif newInterval[0] > interval[1]:
                res.append(interval)
            else:
                newInterval = [
                    min(newInterval[0], interval[0]),
                    max(newInterval[1], interval[1]),
                ]

        res.append(newInterval)
        return res
```
:::
