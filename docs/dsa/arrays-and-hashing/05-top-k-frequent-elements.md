# 347. Top K Frequent Elements

- **Pattern:** Arrays & Hashing (Bucket Sort by Frequency)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/top-k-frequent-elements/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=YPTqKIgVk-k)

## Problem Idea

Given an integer array `nums` and an integer `k`, return the `k` most frequent elements in any order. Aim for better than `O(n log n)`.

---

## Intuition & Approaches

### 1. Min-Heap of Size `k`
Count frequencies in a `dict`, then push `(freq, num)` onto a min-heap keeping size `<= k`.
- **Time:** `O(n log k)` · **Space:** `O(n)`

### 2. Optimal: Bucket Sort (`O(n)` Time)
Any element can appear at most `n = len(nums)` times. Create `buckets = [[] for _ in range(n + 1)]`, where `buckets[freq]` stores all numbers that appeared `freq` times. Scan `buckets` from `n` down to `1` and collect `k` elements.

::: details Optimal Python Solution — Time: O(n), Space: O(n)
```python
from collections import Counter


class Solution:
    def topKFrequent(self, nums: list[int], k: int) -> list[int]:
        counts = Counter(nums)
        buckets: list[list[int]] = [[] for _ in range(len(nums) + 1)]

        for num, freq in counts.items():
            buckets[freq].append(num)

        res: list[int] = []
        for freq in range(len(buckets) - 1, 0, -1):
            for num in buckets[freq]:
                res.append(num)
                if len(res) == k:
                    return res
        return res
```

**FDE Connection:** Frequency bucketing avoids `O(n log n)` full sorts when ranking top error codes or top queried topics in large log streams.
:::
