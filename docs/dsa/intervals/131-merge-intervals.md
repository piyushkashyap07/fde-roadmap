# 56. Merge Intervals

- **Pattern:** Intervals (Sort by Start + Extend Last End)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/merge-intervals/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=44H3cEC2fFM)

## Problem Idea

Given an array of `intervals = [[start, end], ...]`, merge all overlapping intervals and return the resulting non-overlapping intervals.

---

## Intuition & Approaches

Sort `intervals` by `start` (`intervals.sort(key=lambda x: x[0])`), seed `res = [intervals[0]]`, then for each `[start, end]`:
- If `start <= res[-1][1]`, merge by updating `res[-1][1] = max(res[-1][1], end)`.
- Else append `[start, end]`.

::: details Optimal Python Solution — Time: O(n log n), Space: O(n)
```python
class Solution:
    def merge(self, intervals: list[list[int]]) -> list[list[int]]:
        intervals.sort(key=lambda pair: pair[0])
        res = [intervals[0]]

        for start, end in intervals[1:]:
            last_end = res[-1][1]
            if start <= last_end:
                res[-1][1] = max(last_end, end)
            else:
                res.append([start, end])

        return res
```
:::
