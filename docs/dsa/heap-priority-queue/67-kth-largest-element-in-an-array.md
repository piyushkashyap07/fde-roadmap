# 215. Kth Largest Element in an Array

- **Pattern:** Min-Heap of Size `k` / QuickSelect
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/kth-largest-element-in-an-array/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=XEmy13g1Qxc)

## Problem Idea

Return the `k`-th largest element in an unsorted array `nums` (counting duplicates).

---

## Intuition & Approaches

1. **Min-Heap of size `k`:** Maintain `k` largest elements (`O(n log k)` time, `O(k)` space—always fast even on adversarial duplicate inputs!).
2. **QuickSelect:** `O(n)` average time, `O(1)` extra space (though `O(n^2)` worst-case without random pivot / 3-way partition).

::: details Optimal Python Solution — Time: O(n log k), Space: O(k) (Reliable)
```python
import heapq


class Solution:
    def findKthLargest(self, nums: list[int], k: int) -> int:
        min_heap: list[int] = []
        for num in nums:
            heapq.heappush(min_heap, num)
            if len(min_heap) > k:
                heapq.heappop(min_heap)
        return min_heap[0]
```
:::
