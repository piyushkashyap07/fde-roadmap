# 371. Sum of Two Integers

- **Pattern:** Bit Manipulation (Half-Adder `XOR` + Carry `AND << 1` with 32-Bit Mask)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/sum-of-two-integers/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=gVUrDV4tZfY)

## Problem Idea

Calculate the sum of two integers `a` and `b` **without using `+` or `-`**.

---

## Intuition & Approaches

Bitwise addition splits into two parts repeated until `carry == 0`:
- **Sum without carry:** `a ^ b`
- **Carry bits:** `(a & b) << 1`

::: warning Python Arbitrary-Precision Integer Trap
Unlike Java/C++, Python integers have **infinite bits**, so negative numbers in two's complement would loop infinitely without a 32-bit mask `MASK = 0xFFFFFFFF`! Mask `a` and `b` to 32 bits each iteration, then if `a > 0x7FFFFFFF` (sign bit set), convert back to signed negative Python `int` via `~(a ^ MASK)`.
:::

::: details Optimal Python Solution — Time: O(1) (<= 32 iterations), Space: O(1)
```python
class Solution:
    def getSum(self, a: int, b: int) -> int:
        mask = 0xFFFFFFFF
        max_int = 0x7FFFFFFF

        while b != 0:
            carry = ((a & b) << 1) & mask
            a = (a ^ b) & mask
            b = carry

        return a if a <= max_int else ~(a ^ mask)
```
:::
