# 242. Valid Anagram

- **Pattern:** Arrays & Hashing (Character Frequency Count)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/valid-anagram/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=9UtInBqnCgA)

## Problem Idea

Given two strings `s` and `t`, return `True` if `t` is an anagram of `s` (same characters with identical frequencies), and `False` otherwise.

---

## Intuition & Approaches

### 1. Sorting
Sort both strings and compare `sorted(s) == sorted(t)`.
- **Time:** `O(n log n)` · **Space:** `O(n)`

### 2. Optimal: Frequency Hash Map (`dict` / `Counter`)
First check `len(s) != len(t)` for an instant `O(1)` rejection. Then count occurrences of each character in `s` and `t` and compare counts.

::: details Optimal Python Solution — Time: O(n), Space: O(1) alphabet / O(k) unique chars
```python
class Solution:
    def isAnagram(self, s: str, t: str) -> bool:
        if len(s) != len(t):
            return False

        counts: dict[str, int] = {}
        for ch_s, ch_t in zip(s, t):
            counts[ch_s] = counts.get(ch_s, 0) + 1
            counts[ch_t] = counts.get(ch_t, 0) - 1

        return all(v == 0 for v in counts.values())
```

**Python Shortcut:** `from collections import Counter; return Counter(s) == Counter(t)` — interviewers appreciate knowing `Counter`, and also being able to write the manual `dict` loop when asked!
:::
