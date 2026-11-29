# 46. Permutations

- **Pattern:** Backtracking (`used` / Sub-Problem Recursion)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/permutations/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=s7AvT7cGdSo)

## Problem Idea

Given an array `nums` of distinct integers, return all possible permutations (`n!`).

---

## Intuition & Approaches

Track `used = [False] * len(nums)` alongside `path: list[int]`. At each depth, loop over all unused elements, mark `used[i] = True`, recurse, and restore `used[i] = False` on backtrack.

::: details Optimal Python Solution — Time: O(n * n!), Space: O(n)
```python
class Solution:
    def permute(self, nums: list[int]) -> list[list[int]]:
        res: list[list[int]] = []
        path: list[int] = []
        used = [False] * len(nums)

        def dfs() -> None:
            if len(path) == len(nums):
                res.append(path.copy())
                return
            for i, num in enumerate(nums):
                if not used[i]:
                    used[i] = True
                    path.append(num)
                    dfs()
                    path.pop()
                    used[i] = False

        dfs()
        return res
```
:::
