# 90. Subsets II

- **Pattern:** Backtracking (Sort + Skip Duplicate Branches)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/subsets-ii/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=Vn2v6ajA7U0)

## Problem Idea

Given an integer array `nums` that **may contain duplicates**, return all possible **unique** subsets.

---

## Intuition & Approaches

**Sort `nums` first** so identical values are adjacent.
At index `i`:
- Left branch includes `nums[i]` (`dfs(i + 1)`).
- Right branch skips `nums[i]`—and **skips all consecutive duplicates** `while i + 1 < len(nums) and nums[i] == nums[i + 1]: i += 1` so we don't generate identical subsets!

::: details Optimal Python Solution — Time: O(n * 2^n), Space: O(n)
```python
class Solution:
    def subsetsWithDup(self, nums: list[int]) -> list[list[int]]:
        nums.sort()
        res: list[list[int]] = []
        subset: list[int] = []

        def dfs(i: int) -> None:
            if i == len(nums):
                res.append(subset.copy())
                return

            subset.append(nums[i])
            dfs(i + 1)
            subset.pop()

            while i + 1 < len(nums) and nums[i] == nums[i + 1]:
                i += 1
            dfs(i + 1)

        dfs(0)
        return res
```
:::
