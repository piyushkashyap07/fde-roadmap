# 70. Climbing Stairs

- **Pattern:** 1-D DP (Fibonacci Recurrence)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/climbing-stairs/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=Y0lT9Fck7qI)

## Problem Idea

You are climbing a staircase of `n` steps. Each turn you can climb `1` or `2` steps. Return the number of distinct ways to reach the top.

---

## Intuition & Approaches

Ways to reach step `i` equals `ways(i - 1) + ways(i - 2)` (either step from `i - 1` or jump from `i - 2`). Keep just two rolling variables `one, two` in `O(1)` space!

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def climbStairs(self, n: int) -> int:
        one = two = 1
        for _ in range(n - 1):
            one, two = one + two, one
        return one
```
:::
