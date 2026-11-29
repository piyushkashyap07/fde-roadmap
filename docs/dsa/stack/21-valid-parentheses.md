# 20. Valid Parentheses

- **Pattern:** Stack (LIFO matching)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/valid-parentheses/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=WTzjTskDFMg)

## Problem Idea

Given a string `s` containing only `(`, `)`, `{`, `}`, `[`, `]`, determine if the input string is valid: every opening bracket must be closed by the **same type** of bracket in the **correct nested order**.

---

## Intuition & Approaches

### Why Counters Aren't Enough
Counting `open == close` fails on `"([)]"` because the most recently opened bracket `[` must close **before** `(`. That "most recent first" constraint is the exact definition of a **Stack**.

### Optimal: Stack + Closing-to-Opening Map
1. Keep a dictionary `close_to_open = {")": "(", "]": "[", "}": "{"}`.
2. Push opening brackets onto `stack`.
3. On a closing bracket, check that `stack` is non-empty and `stack[-1] == close_to_open[ch]`; pop if it matches, else return `False`.
4. At the end, return `len(stack) == 0` (ensuring no unclosed openers remain).

::: details Optimal Python Solution ($O(n)$ Time, $O(n)$ Space)
```python
class Solution:
    def isValid(self, s: str) -> bool:
        stack: list[str] = []
        close_to_open = {")": "(", "]": "[", "}": "{"}

        for ch in s:
            if ch in close_to_open:
                if stack and stack[-1] == close_to_open[ch]:
                    stack.pop()
                else:
                    return False
            else:
                stack.append(ch)

        return not stack
```
:::
