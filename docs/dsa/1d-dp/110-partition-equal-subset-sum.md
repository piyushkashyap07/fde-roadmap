# 416. Partition Equal Subset Sum

- **Pattern:** 1-D DP (0/1 Knapsack Subset Sums Set)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/partition-equal-subset-sum/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=IsvocB5BJhw)

## Problem Idea

Given positive integers `nums`, return `True` if you can partition the array into two subsets with **equal sum**.

---

## Intuition & Approaches

If `sum(nums)` is odd, return `False` immediately. Otherwise the target sum is `target = sum(nums) // 2`.
Maintain a set `dp = {0}` of all reachable subset sums. For each `num`, add `s + num` (for `s in dp` with `s + num <= target`) into a next set—return `True` as soon as `target` is reached!

::: details Optimal Python Solution — Time: O(n * target), Space: O(target)
```python
class Solution:
    def canPartition(self, nums: list[int]) -> bool:
        total = sum(nums)
        if total % 2:
            return False

        target = total // 2
        dp = {0}

        for num in nums:
            next_dp = dp.copy()
            for s in dp:
                if s + num == target:
                    return True
                if s + num < target:
                    next_dp.add(s + num)
            dp = next_dp

        return target in dp
```
:::
