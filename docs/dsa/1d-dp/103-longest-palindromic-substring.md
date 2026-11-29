# 5. Longest Palindromic Substring

- **Pattern:** 1-D DP / Expand Around Center
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/longest-palindromic-substring/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=XYQecbcd6_c)

## Problem Idea

Given a string `s`, return the longest palindromic substring in `s`.

---

## Intuition & Approaches

Instead of building an `O(n^2)` DP table, **expand outward from every center** in `O(1)` extra space! For each index `i`, check both:
- Odd-length palindromes centered at `(i, i)`
- Even-length palindromes centered at `(i, i + 1)`

::: details Optimal Python Solution — Time: O(n^2), Space: O(1) extra
```python
class Solution:
    def longestPalindrome(self, s: str) -> str:
        best_l, best_r = 0, 0

        def expand(l: int, r: int) -> None:
            nonlocal best_l, best_r
            while l >= 0 and r < len(s) and s[l] == s[r]:
                if (r - l) > (best_r - best_l):
                    best_l, best_r = l, r
                l -= 1
                r += 1

        for i in range(len(s)):
            expand(i, i)
            expand(i, i + 1)

        return s[best_l : best_r + 1]
```
:::
