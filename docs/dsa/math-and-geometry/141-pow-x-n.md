# 50. Pow(x, n)

- **Pattern:** Math & Geometry (Binary Exponentiation)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/powx-n/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=g9YQyYi4IQQ)

## Problem Idea

Implement `pow(x, n)` (`x^n`) in `O(log |n|)` time, handling negative exponents (`n < 0`) cleanly.

---

## Intuition & Approaches

Instead of multiplying `x` `n` times (`O(n)`), square the problem in half each step:
`x^n = (x * x)^(n // 2)` (times an extra `x` when `n` is odd!).
If `n < 0`, compute `res` for `abs(n)` and return `1.0 / res`.

::: details Optimal Python Solution — Time: O(log |n|), Space: O(log |n|) or O(1) iterative
```python
class Solution:
    def myPow(self, x: float, n: int) -> float:
        def helper(base: float, exp: int) -> float:
            if base == 0:
                return 0.0
            if exp == 0:
                return 1.0
            half = helper(base * base, exp // 2)
            return base * half if exp % 2 else half

        ans = helper(x, abs(n))
        return ans if n >= 0 else 1.0 / ans
```
:::
