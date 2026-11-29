# 1046. Last Stone Weight

- **Pattern:** Max-Heap Simulation (Negated `heapq`)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/last-stone-weight/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=B-QCq79-Vfw)

## Problem Idea

Repeatedly smash the two heaviest stones `y >= x`. If `x == y`, both are destroyed; otherwise `y - x` remains. Return the last remaining stone's weight, or `0`.

---

## Intuition & Approaches

Negate all stone weights so Python's `heapq` acts as a max-heap (`heapify` in `O(n)`). Pop the two largest each turn and push `-(y - x)` back if `y > x`.

::: details Optimal Python Solution — Time: O(n log n), Space: O(n)
```python
import heapq


class Solution:
    def lastStoneWeight(self, stones: list[int]) -> int:
        max_heap = [-s for s in stones]
        heapq.heapify(max_heap)

        while len(max_heap) > 1:
            first = -heapq.heappop(max_heap)
            second = -heapq.heappop(max_heap)
            if first > second:
                heapq.heappush(max_heap, -(first - second))

        return -max_heap[0] if max_heap else 0
```
:::
