# 213. House Robber II

- **Pattern:** 1-D DP (Circular Array Split into Two Linear Runs)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/house-robber-ii/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=rWAJCfYYOvM)

## Problem Idea

Same as House Robber, except houses are arranged in a **circle** (the first and last houses are adjacent).

---

## Intuition & Approaches

Since `nums[0]` and `nums[-1]` cannot both be robbed, solve standard linear House Robber twice and take the max:
1. Exclude the last house: `rob_linear(nums[:-1])`
2. Exclude the first house: `rob_linear(nums[1:])`
*(Handle `len(nums) == 1` cleanly via `max(nums[0], ...)`.)*

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def rob(self, nums: list[int]) -> int:
        def rob_linear(arr: list[int]) -> int:
            rob1 = rob2 = 0
            for x in arr:
                rob1, rob2 = rob2, max(x + rob1, rob2)
            return rob2

        return max(nums[0], rob_linear(nums[1:]), rob_linear(nums[:-1]))
```
:::
