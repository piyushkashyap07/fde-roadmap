# 190. Reverse Bits

- **Pattern:** Bit Manipulation (32-Bit Extraction & Shift)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/reverse-bits/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=UcoN6UjAI64)

## Problem Idea

Reverse the bits of a given **32-bit unsigned integer** `n`.

---

## Intuition & Approaches

Loop `i` from `0` to `31`: extract bit `i` via `bit = (n >> i) & 1`, and place it at mirrored position `31 - i` via `res |= bit << (31 - i)`.

::: details Optimal Python Solution — Time: O(1) (32 iterations), Space: O(1)
```python
class Solution:
    def reverseBits(self, n: int) -> int:
        res = 0
        for i in range(32):
            bit = (n >> i) & 1
            res |= bit << (31 - i)
        return res
```
:::
