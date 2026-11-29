# 202. Happy Number

- **Pattern:** Math & Geometry (Cycle Detection on Sum of Squared Digits)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/happy-number/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=ljz85bxOYJ0)

## Problem Idea

Repeatedly replace `n` with the sum of squares of its digits. Return `True` if it reaches `1`, or `False` if it loops endlessly without hitting `1`.

---

## Intuition & Approaches

Either store visited numbers in a `set` or use **Floyd's slow/fast pointers** (`O(1)` space!): advance `slow = next_num(slow)` and `fast = next_num(next_num(fast))` until `slow == fast`. Return `slow == 1`.

::: details Optimal Python Solution — Time: O(log n), Space: O(1)
```python
class Solution:
    def isHappy(self, n: int) -> bool:
        def sum_sq(x: int) -> int:
            total = 0
            while x:
                d = x % 10
                total += d * d
                x //= 10
            return total

        slow, fast = n, sum_sq(n)
        while slow != fast:
            slow = sum_sq(slow)
            fast = sum_sq(sum_sq(fast))
        return slow == 1
```
:::
