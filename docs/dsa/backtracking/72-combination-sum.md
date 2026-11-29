# 39. Combination Sum

- **Pattern:** Backtracking (Unlimited Reuse vs. Advance Index)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/combination-sum/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=GBKI9VSKdGg)

## Problem Idea

Given distinct positive integers `candidates` and `target`, return all unique combinations where chosen numbers sum to `target`. The **same number may be chosen unlimited times**.

---

## Intuition & Approaches

To avoid duplicate permutations like `[2, 3]` and `[3, 2]`, branch on:
- **Left branch (reuse `candidates[i]`):** call `dfs(i, cur, total + candidates[i])` (stay at `i`!).
- **Right branch (skip `candidates[i]` forever):** call `dfs(i + 1, cur, total)`.

Prune immediately if `total > target` or `i == len(candidates)`.

::: details Optimal Python Solution — Time: O(2^target), Space: O(target)
```python
class Solution:
    def combinationSum(self, candidates: list[int], target: int) -> list[list[int]]:
        res: list[list[int]] = []
        curr: list[int] = []

        def dfs(i: int, total: int) -> None:
            if total == target:
                res.append(curr.copy())
                return
            if i >= len(candidates) or total > target:
                return

            curr.append(candidates[i])
            dfs(i, total + candidates[i])

            curr.pop()
            dfs(i + 1, total)

        dfs(0, 0)
        return res
```
:::
