# 3. Longest Substring Without Repeating Characters

- **Pattern:** Sliding Window + `set`
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/longest-substring-without-repeating-characters/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=wiGpQwVHdE0)

## Problem Idea

Given a string `s`, find the length of the longest contiguous substring without duplicate characters.

---

## Intuition & Approaches

### Optimal: Expand `right`, Shrink `left` While Duplicate Exists
Maintain a `char_set` of characters inside the current window `s[left : right + 1]`.
Before adding `s[right]`, if `s[right]` is already in `char_set`, remove `s[left]` and increment `left` until the duplicate is evicted. Then add `s[right]` and update `best = max(best, right - left + 1)`.

::: details Optimal Python Solution — Time: O(n), Space: O(min(n, charset))
```python
class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        seen: set[str] = set()
        left = 0
        best = 0

        for right, ch in enumerate(s):
            while ch in seen:
                seen.remove(s[left])
                left += 1
            seen.add(ch)
            best = max(best, right - left + 1)

        return best
```
:::
