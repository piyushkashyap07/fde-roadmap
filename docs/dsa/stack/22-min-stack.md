# 155. Min Stack

- **Pattern:** Stack (Synchronized Prefix-Min Stack)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/min-stack/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=qkLl7nAwDPo)

## Problem Idea

Design a stack supporting `push(val)`, `pop()`, `top()`, and `getMin()`—all in **`O(1)` time**.

---

## Intuition & Approaches

### Optimal: Parallel `min_stack`
Store a second stack `min_stack` alongside `stack`. Whenever `val` is pushed onto `stack`, push `min(val, min_stack[-1])` onto `min_stack`. When popping, pop both stacks so `min_stack[-1]` always holds the minimum of the current stack prefix in `O(1)`!

::: details Optimal Python Solution — Time: O(1) all ops, Space: O(n)
```python
class MinStack:
    def __init__(self) -> None:
        self.stack: list[int] = []
        self.min_stack: list[int] = []

    def push(self, val: int) -> None:
        self.stack.append(val)
        curr_min = min(val, self.min_stack[-1]) if self.min_stack else val
        self.min_stack.append(curr_min)

    def pop(self) -> None:
        self.stack.pop()
        self.min_stack.pop()

    def top(self) -> int:
        return self.stack[-1]

    def getMin(self) -> int:
        return self.min_stack[-1]
```
:::
