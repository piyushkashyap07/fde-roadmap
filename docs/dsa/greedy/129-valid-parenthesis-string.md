# 678. Valid Parenthesis String

- **Pattern:** Greedy (`left_min`, `left_max` Balance Range)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/valid-parenthesis-string/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=QhPdNS143Qg)

## Problem Idea

Given string `s` containing `(`, `)`, and wildcard `*` (which can be `(`, `)`, or empty `""`), return `True` if `s` can represent valid parentheses.

---

## Intuition & Approaches

Track the **range `[left_min, left_max]`** of possible open `(` counts as you scan:
- On `(`: `left_min += 1`, `left_max += 1`.
- On `)`: `left_min -= 1`, `left_max -= 1`.
- On `*`: `left_min -= 1` (treat as `)`), `left_max += 1` (treat as `(`).

Two invariants:
1. If `left_max < 0`, too many `)` even in best case → return `False` immediately!
2. Clamp `left_min = max(left_min, 0)` (don't go negative by turning `*` into invalid `)`).
At the end, `0` must lie in `[left_min, left_max]`, i.e. `left_min == 0`.

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def checkValidString(self, s: str) -> bool:
        left_min = left_max = 0

        for ch in s:
            if ch == "(":
                left_min += 1
                left_max += 1
            elif ch == ")":
                left_min -= 1
                left_max -= 1
            else:
                left_min -= 1
                left_max += 1

            if left_max < 0:
                return False
            if left_min < 0:
                left_min = 0

        return left_min == 0
```
:::
