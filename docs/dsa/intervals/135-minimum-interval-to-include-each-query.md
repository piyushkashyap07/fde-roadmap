# 1851. Minimum Interval to Include Each Query

- **Pattern:** Intervals (Offline Sorted Queries + Min-Heap by Size)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/minimum-interval-to-include-each-query/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=5hQ5WWW5awQ)

## Problem Idea

For each query `q`, find the size (`r - l + 1`) of the **smallest** interval `[l, r]` covering `l <= q <= r`, or `-1` if none covers `q`.

---

## Intuition & Approaches

Sort `intervals` by `start` AND sort unique `queries` ascending (recording answers in a `res_map[q]` so original query order is restored at the end):
1. Push all intervals with `l <= q` onto a min-heap as `(r - l + 1, r)`.
2. Pop expired intervals whose `r < q`.
3. The heap top `min_heap[0][0]` is the smallest valid interval covering `q`!

::: details Optimal Python Solution — Time: O(n log n + q log q), Space: O(n + q)
```python
import heapq


class Solution:
    def minInterval(self, intervals: list[list[int]], queries: list[int]) -> list[int]:
        intervals.sort()
        min_heap: list[tuple[int, int]] = []  # (size, right_end)
        ans: dict[int, int] = {}
        i = 0

        for q in sorted(queries):
            while i < len(intervals) and intervals[i][0] <= q:
                l, r = intervals[i]
                heapq.heappush(min_heap, (r - l + 1, r))
                i += 1

            while min_heap and min_heap[0][1] < q:
                heapq.heappop(min_heap)

            ans[q] = min_heap[0][0] if min_heap else -1

        return [ans[q] for q in queries]
```
:::
