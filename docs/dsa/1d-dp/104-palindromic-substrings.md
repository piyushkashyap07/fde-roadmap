# 647. Palindromic Substrings

- **Pattern:** 1-D DP / Expand Around Center
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/palindromic-substrings/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=4RACzI5-du8)

## Problem Idea

Given a string `s`, return the **total count** of palindromic substrings in `s`.

---

## Intuition & Approaches

Expand outward from every odd `(i, i)` and even `(i, i + 1)` center, incrementing `count += 1` each time `s[l] == s[r]` succeeds.

::: details Optimal Python Solution — Time: O(n^2), Space: O(1)
```python
class Solution:
    def countSubstrings(self, s: str) -> int:
        def count_pal(l: int, r: int) -> int:
            cnt = 0
            while l >= 0 and r < len(s) and s[l] == s[r]:
                cnt += 1
                l -= 1
                r += 1
            return cnt

        total = 0
        for i in range(len(s)):
            total += count_pal(i, i) + count_pal(i, i + 1)
        return total
```
:::
