# 136. Single Number

- **Pattern:** Bit Manipulation (`a ^ a == 0` XOR Cancellation)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/single-number/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=qMPX1AOa83k)

## Problem Idea

Every element in `nums` appears **twice** except for one unique element. Find that single one in **`O(n)` time** and **`O(1)` extra space**.

---

## Intuition & Approaches

XOR satisfies `a ^ a = 0` and `a ^ 0 = a` (and is associative + commutative). XORing every number in `nums` cancels out all pairs, leaving only the unique number!

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def singleNumber(self, nums: list[int]) -> int:
        res = 0
        for n in nums:
            res ^= n
        return res
```
:::
