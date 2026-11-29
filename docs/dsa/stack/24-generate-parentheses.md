# 22. Generate Parentheses

- **Pattern:** Stack / Backtracking (`open_n`, `closed_n` invariants)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/generate-parentheses/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=s9fokUqJ76A)

## Problem Idea

Given `n` pairs of parentheses, generate all combinations of well-formed parentheses.

---

## Intuition & Approaches

Maintain counts `open_n` and `closed_n` while building a character stack:
1. You can add `"("` whenever `open_n < n`.
2. You can add `")"` only when `closed_n < open_n` (guarantees validity at every prefix).
3. Base case: `open_n == closed_n == n` → append `"".join(stack)`.

::: details Optimal Python Solution — Time: O(4^n / sqrt(n)) Catalan, Space: O(n) stack depth
```python
class Solution:
    def generateParenthesis(self, n: int) -> list[str]:
        stack: list[str] = []
        res: list[str] = []

        def backtrack(open_n: int, closed_n: int) -> None:
            if open_n == closed_n == n:
                res.append("".join(stack))
                return

            if open_n < n:
                stack.append("(")
                backtrack(open_n + 1, closed_n)
                stack.pop()

            if closed_n < open_n:
                stack.append(")")
                backtrack(open_n, closed_n + 1)
                stack.pop()

        backtrack(0, 0)
        return res
```
:::
