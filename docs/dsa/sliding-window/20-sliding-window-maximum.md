# 239. Sliding Window Maximum

- **Pattern:** Sliding Window + Monotonic Decreasing Deque
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/sliding-window-maximum/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=DfljaUwZsOk)

## Problem Idea

Given an array `nums` and window size `k`, slide the window one step at a time from left to right and return the **maximum** in each window.

---

## Intuition & Approaches

### 1. Scan Each Window / Max-Heap
- Scanning each window takes `O(n * k)`.
- Lazy-deletion heap takes `O(n log n)`.

### 2. Optimal: Monotonic Decreasing `deque` of Indices (`O(n)`)
Store **indices** in `dq = deque()` such that `nums[dq[0]] >= nums[dq[1]] >= ...`:
1. Before pushing `right`, pop from the **right** while `nums[dq[-1]] < nums[right]` (smaller elements can never be the max while `right` is in the window).
2. Append `right`.
3. If `dq[0] < left`, pop it from the **left** (out of window bounds).
4. Once `right + 1 >= k`, append `nums[dq[0]]` to `res` and advance `left += 1`.

::: details Optimal Python Solution — Time: O(n), Space: O(k)
```python
from collections import deque


class Solution:
    def maxSlidingWindow(self, nums: list[int], k: int) -> list[int]:
        dq: deque[int] = deque()
        res: list[int] = []
        left = 0

        for right, num in enumerate(nums):
            while dq and nums[dq[-1]] < num:
                dq.pop()
            dq.append(right)

            if dq[0] < left:
                dq.popleft()

            if right + 1 >= k:
                res.append(nums[dq[0]])
                left += 1

        return res
```
:::
