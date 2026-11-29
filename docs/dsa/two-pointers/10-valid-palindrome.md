# 125. Valid Palindrome

- **Pattern:** Two Pointers (Opposite Ends)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/valid-palindrome/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=jJXJ16kPFWg)

## Problem Idea

Given a string `s`, return `True` if it reads the same forward and backward after converting uppercase letters to lowercase and removing all non-alphanumeric characters.

---

## Intuition & Approaches

### 1. Filter & Reverse String
Build a cleaned lowercase string `filtered = [c.lower() for c in s if c.isalnum()]` and compare `filtered == filtered[::-1]`.
- **Time:** `O(n)` · **Space:** `O(n)`

### 2. Optimal: In-Place Two Pointers (`O(1)` Space)
Place `left = 0` and `right = len(s) - 1`. Skip any non-alphanumeric characters (`not s[i].isalnum()`), then compare `s[left].lower() != s[right].lower()`.

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def isPalindrome(self, s: str) -> bool:
        left, right = 0, len(s) - 1

        while left < right:
            while left < right and not s[left].isalnum():
                left += 1
            while left < right and not s[right].isalnum():
                right -= 1

            if s[left].lower() != s[right].lower():
                return False
            left += 1
            right -= 1

        return True
```
:::
