# 295. Find Median from Data Stream

- **Pattern:** Two Heaps (Max-Heap `small` + Min-Heap `large`)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/find-median-from-data-stream/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=itmhHWaHupI)

## Problem Idea

Design `MedianFinder` supporting `addNum(num)` and `findMedian()` on a continuous stream of integers.

---

## Intuition & Approaches

Split the stream into two balanced halves:
- `small` (max-heap via negation) holding the smaller half
- `large` (min-heap) holding the larger half

Maintain two invariants after every `addNum`:
1. Every element in `small <=` every element in `large`.
2. `abs(len(small) - len(large)) <= 1`.

Then `findMedian()` is always `O(1)`!

::: details Optimal Python Solution — Time: O(log n) addNum, O(1) findMedian, Space: O(n)
```python
import heapq


class MedianFinder:
    def __init__(self) -> None:
        self.small: list[int] = []  # max-heap (negated)
        self.large: list[int] = []  # min-heap

    def addNum(self, num: int) -> None:
        heapq.heappush(self.small, -num)

        if self.small and self.large and (-self.small[0] > self.large[0]):
            heapq.heappush(self.large, -heapq.heappop(self.small))

        if len(self.small) > len(self.large) + 1:
            heapq.heappush(self.large, -heapq.heappop(self.small))
        if len(self.large) > len(self.small) + 1:
            heapq.heappush(self.small, -heapq.heappop(self.large))

    def findMedian(self) -> float:
        if len(self.small) > len(self.large):
            return float(-self.small[0])
        if len(self.large) > len(self.small):
            return float(self.large[0])
        return (-self.small[0] + self.large[0]) / 2.0
```
:::
