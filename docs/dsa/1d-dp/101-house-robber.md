# 198. House Robber

- **Pattern:** 1-D DP (Take vs. Skip Non-Adjacent)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/house-robber/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=73r3KWiEvyk)

## Problem Idea

Given `nums` (cash in each house along a street), return the maximum amount you can rob **without robbing two adjacent houses**.

---

## Intuition & Approaches

At house `num`, you choose the max of:
- **Rob `num`:** `num + rob1` (best up to `i - 2`)
- **Skip `num`:** `rob2` (best up to `i - 1`)

Update `rob1, rob2 = rob2, max(num + rob1, rob2)`.

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def rob(self, nums: list[int]) -> int:
        rob1 = rob2 = 0
        for num in nums:
            rob1, rob2 = rob2, max(num + rob1, rob2)
        return rob2
```
:::
