# 131. Palindrome Partitioning

- **Pattern:** Backtracking (Prefix Palindrome Cut)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/palindrome-partitioning/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=3jvWodd7ht0)

## Problem Idea

Given string `s`, partition `s` such that every substring of the partition is a **palindrome**. Return all possible palindrome partitionings.

---

## Intuition & Approaches

At start index `i`, try every end index `j` from `i` to `len(s) - 1`. If `s[i : j + 1]` is a palindrome, append it to `part` and recurse from `j + 1`, popping afterward.

::: details Optimal Python Solution — Time: O(n * 2^n), Space: O(n)
```python
class Solution:
    def partition(self, s: str) -> list[list[str]]:
        res: list[list[str]] = []
        part: list[str] = []

        def is_pal(l: int, r: int) -> bool:
            while l < r:
                if s[l] != s[r]:
                    return False
                l += 1
                r -= 1
            return True

        def dfs(i: int) -> None:
            if i == len(s):
                res.append(part.copy())
                return
            for j in range(i, len(s)):
                if is_pal(i, j):
                    part.append(s[i : j + 1])
                    dfs(j + 1)
                    part.pop()

        dfs(0)
        return res
```
:::
