# 43. Multiply Strings

- **Pattern:** Math & Geometry (Grade-School Digit Array Multiplication)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/multiply-strings/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=1vZswirL8Y8)

## Problem Idea

Multiply two non-negative integers given as strings `num1` and `num2` **without converting the whole strings directly to integers** (`int()`).

---

## Intuition & Approaches

A product of lengths `m` and `n` has at most `m + n` digits. Reverse both strings so index `0` is the ones place:
- `digit1 * digit2` contributes directly to `res[i1 + i2]`.
- Store `res[i1 + i2] % 10` and carry `res[i1 + i2] // 10` into `res[i1 + i2 + 1]`.
Reverse `res`, strip leading zeros, and join!

::: details Optimal Python Solution — Time: O(m * n), Space: O(m + n)
```python
class Solution:
    def multiply(self, num1: str, num2: str) -> str:
        if "0" in (num1, num2):
            return "0"

        res = [0] * (len(num1) + len(num2))
        n1, n2 = num1[::-1], num2[::-1]

        for i1 in range(len(n1)):
            for i2 in range(len(n2)):
                prod = int(n1[i1]) * int(n2[i2])
                res[i1 + i2] += prod
                res[i1 + i2 + 1] += res[i1 + i2] // 10
                res[i1 + i2] %= 10

        res = res[::-1]
        start = 0
        while start < len(res) and res[start] == 0:
            start += 1
        return "".join(map(str, res[start:]))
```
:::
