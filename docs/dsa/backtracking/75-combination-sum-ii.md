# 40. Combination Sum II

- **Pattern:** Backtracking (Sort + Skip Duplicate Starts)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/combination-sum-ii/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=rSA3t6BDDwg)

## Problem Idea

Given `candidates` (may contain duplicates) and `target`, find all unique combinations summing to `target` where each element may be used **at most once**.

---

## Intuition & Approaches

Sort `candidates` first. In a `for j in range(start, len(candidates))` loop:
- If `j > start and candidates[j] == candidates[j - 1]: continue` (skip duplicates at the **same recursion depth**!).
- If `candidates[j] > remain: break` (sorted array pruning!).
- Recurse with `j + 1` (each index used at most once).

::: details Optimal Python Solution — Time: O(2^n), Space: O(n)
```python
class Solution:
    def combinationSum2(self, candidates: list[int], target: int) -> list[list[int]]:
        candidates.sort()
        res: list[list[int]] = []
        path: list[int] = []

        def dfs(start: int, remain: int) -> None:
            if remain == 0:
                res.append(path.copy())
                return

            for j in range(start, len(candidates)):
                if j > start and candidates[j] == candidates[j - 1]:
                    continue
                if candidates[j] > remain:
                    break
                path.append(candidates[j])
                dfs(j + 1, remain - candidates[j])
                path.pop()

        dfs(0, target)
        return res
```
:::
