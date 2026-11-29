# 7. Reverse Integer

- **Pattern:** Bit Manipulation / Math (Digit Pop & Push with 32-Bit Overflow Check)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/reverse-integer/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=HAgLH58IgJQ)

## Problem Idea

Given a signed 32-bit integer `x`, return `x` with its digits reversed. If reversing `x` causes the value to go outside `[-2^31, 2^31 - 1]`, return `0`.

---

## Intuition & Approaches

In Python, `%` and `//` on negative numbers round toward `-inf` (e.g., `-1 % 10 == 9`), so use `int(math.fmod(x, 10))` and `int(x / 10)` to truncate toward zero cleanly—or work with `abs(x)` and reapply the sign while checking 32-bit bounds `[-2147483648, 2147483647]` before multiplying by 10!

::: details Optimal Python Solution — Time: O(log10(|x|)) = O(1), Space: O(1)
```python
import math


class Solution:
    def reverse(self, x: int) -> int:
        MIN_INT = -2147483648  # -2^31
        MAX_INT = 2147483647   #  2^31 - 1

        res = 0
        while x:
            digit = int(math.fmod(x, 10))
            x = int(x / 10)

            if res > MAX_INT // 10 or (res == MAX_INT // 10 and digit >= MAX_INT % 10):
                return 0
            if res < int(MIN_INT / 10) or (
                res == int(MIN_INT / 10) and digit <= int(math.fmod(MIN_INT, 10))
            ):
                return 0

            res = res * 10 + digit

        return res
```
:::
