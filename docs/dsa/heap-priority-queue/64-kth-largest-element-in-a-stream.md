# 703. Kth Largest Element in a Stream

- **Pattern:** Min-Heap of Fixed Size `k`
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/kth-largest-element-in-a-stream/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=hOjcdrqMoQ8)

## Problem Idea

Design a class `KthLargest(k, nums)` with an `add(val)` method that appends `val` to the stream and returns the `k`-th largest element.

---

## Intuition & Approaches

Maintain a **min-heap of size at most `k`**. Whenever `len(heap) > k`, `heappop()` the smallest element. The root `heap[0]` is always the `k`-th largest element in `O(1)`!

::: details Optimal Python Solution — Time: O(n log n) init, O(log k) add, Space: O(k)
```python
import heapq


class KthLargest:
    def __init__(self, k: int, nums: list[int]) -> None:
        self.k = k
        self.min_heap = nums[:]
        heapq.heapify(self.min_heap)
        while len(self.min_heap) > k:
            heapq.heappop(self.min_heap)

    def add(self, val: int) -> int:
        heapq.heappush(self.min_heap, val)
        if len(self.min_heap) > self.k:
            heapq.heappop(self.min_heap)
        return self.min_heap[0]
```
:::
