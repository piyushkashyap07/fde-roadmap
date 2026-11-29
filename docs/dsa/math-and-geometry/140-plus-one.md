# 66. Plus One

- **Pattern:** Math & Geometry (Right-to-Left Carry Propagation)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/plus-one/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=jIaA8boiG1s)

## Problem Idea

Given a large integer represented as an array of `digits` (most significant first), increment the integer by `1` and return the resulting array.

---

## Intuition & Approaches

Walk from right to left:
- If `digits[i] < 9`, increment `digits[i] += 1` and immediately `return digits`!
- Otherwise `digits[i] == 9` → set `digits[i] = 0` and carry left.
- If the loop finishes (e.g. `[9, 9, 9]`), prepend `1`: `return [1] + digits`.

::: details Optimal Python Solution — Time: O(n), Space: O(1) (excluding overflow prepend)
```python
class Solution:
    def plusOne(self, digits: list[int]) -> list[int]:
        for i in range(len(digits) - 1, -1, -1):
            if digits[i] < 9:
                digits[i] += 1
                return digits
            digits[i] = 0
        return [1] + digits
```
:::
