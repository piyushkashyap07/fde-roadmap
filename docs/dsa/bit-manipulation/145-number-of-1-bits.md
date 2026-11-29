# 191. Number of 1 Bits

- **Pattern:** Bit Manipulation (Brian Kernighan's `n & (n - 1)`)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/number-of-1-bits/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=5Km3utixwZs)

## Problem Idea

Given a positive integer `n`, return the number of `1` bits in its binary representation (Hamming weight).

---

## Intuition & Approaches

The operation `n = n & (n - 1)` strips the **lowest set `1` bit** from `n` in one step—so the loop runs only as many times as there are `1` bits (instead of all 32 bits)!

::: details Optimal Python Solution — Time: O(number of 1 bits) = O(1), Space: O(1)
```python
class Solution:
    def hammingWeight(self, n: int) -> int:
        count = 0
        while n:
            n &= n - 1
            count += 1
        return count
```
:::
