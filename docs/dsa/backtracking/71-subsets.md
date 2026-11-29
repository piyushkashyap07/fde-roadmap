# 78. Subsets

- **Pattern:** Backtracking (Include vs. Skip Binary Choice)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/subsets/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=REOH22Xwdkk)

## Problem Idea

Given an integer array `nums` of **unique** elements, return all possible subsets (the power set) in any order.

---

## Intuition & Approaches

At each index `i`, make two decisions:
1. **Include** `nums[i]` (`subset.append(nums[i]); dfs(i + 1)`)
2. **Exclude** `nums[i]` (`subset.pop(); dfs(i + 1)`)

When `i == len(nums)`, append `subset.copy()` to `res`.

::: details Optimal Python Solution — Time: O(n * 2^n), Space: O(n) recursion
```python
class Solution:
    def subsets(self, nums: list[int]) -> list[list[int]]:
        res: list[list[int]] = []
        subset: list[int] = []

        def dfs(i: int) -> None:
            if i == len(nums):
                res.append(subset.copy())
                return

            subset.append(nums[i])
            dfs(i + 1)

            subset.pop()
            dfs(i + 1)

        dfs(0)
        return res
```
:::
