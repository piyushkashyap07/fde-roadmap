# 973. K Closest Points to Origin

- **Pattern:** Min-Heap (`heapify`)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/k-closest-points-to-origin/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=rI2EBUEMfTk)

## Problem Idea

Given an array of `points = [[x, y], ...]` and integer `k`, return the `k` points closest to `(0, 0)` by Euclidean distance.

---

## Intuition & Approaches

You don't need `sqrt` to compare distances—compare `x*x + y*y` directly! Push `(x*x + y*y, x, y)` into a list, call `heapq.heapify` (`O(n)`), and pop `k` times (`O(k log n)`).

::: details Optimal Python Solution — Time: O(n + k log n), Space: O(n)
```python
import heapq


class Solution:
    def kClosest(self, points: list[list[int]], k: int) -> list[list[int]]:
        heap = [(x * x + y * y, x, y) for x, y in points]
        heapq.heapify(heap)
        return [[x, y] for _, x, y in (heapq.heappop(heap) for _ in range(k))]
```
:::
