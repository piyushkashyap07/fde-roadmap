# 150. Evaluate Reverse Polish Notation

- **Pattern:** Stack (Expression Evaluation)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/evaluate-reverse-polish-notation/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=iu0082c4HDE)

## Problem Idea

Evaluate an arithmetic expression in Reverse Polish Notation (postfix), e.g., `["2", "1", "+", "3", "*"] -> 9`. Integer division must **truncate toward zero**.

---

## Intuition & Approaches

Push numbers onto `stack`. On an operator (`+`, `-`, `*`, `/`), pop `b = stack.pop()` then `a = stack.pop()` (note operand order matters for `-` and `/`!), apply `a op b`, and push the result back.

::: warning Python Negative Division Trap
In Python, `-3 // 2 == -2` (floor division), whereas LeetCode requires truncation toward zero (`-1`). Use `int(a / b)`!
:::

::: details Optimal Python Solution — Time: O(n), Space: O(n)
```python
class Solution:
    def evalRPN(self, tokens: list[str]) -> int:
        stack: list[int] = []

        for tok in tokens:
            if tok == "+":
                stack.append(stack.pop() + stack.pop())
            elif tok == "-":
                b, a = stack.pop(), stack.pop()
                stack.append(a - b)
            elif tok == "*":
                stack.append(stack.pop() * stack.pop())
            elif tok == "/":
                b, a = stack.pop(), stack.pop()
                stack.append(int(a / b))
            else:
                stack.append(int(tok))

        return stack[0]
```
:::
