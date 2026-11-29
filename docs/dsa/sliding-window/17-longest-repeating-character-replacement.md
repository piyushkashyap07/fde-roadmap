# 424. Longest Repeating Character Replacement

- **Pattern:** Sliding Window (`window_len - max_freq <= k`)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/longest-repeating-character-replacement/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=gqXU1UyA8pk)

## Problem Idea

Given a string `s` of uppercase English letters and an integer `k`, you can replace at most `k` characters to make a substring consist of a single repeating character. Return the maximum possible substring length.

---

## Intuition & Approaches

For any window `[left, right]`, the cheapest way to make every character identical is to keep the **most frequent character** (`max_freq`) and replace the remaining `(right - left + 1) - max_freq` characters.
- Window is valid iff `(right - left + 1) - max_freq <= k`.
- When invalid, shrink from `left` (`counts[s[left]] -= 1; left += 1`).
- Key optimization: you don't even need to decrement `max_freq` when shrinking, because a smaller `max_freq` can never beat your already-recorded maximum window length!

::: details Optimal Python Solution — Time: O(n), Space: O(1) (26 letters)
```python
class Solution:
    def characterReplacement(self, s: str, k: int) -> int:
        counts: dict[str, int] = {}
        left = 0
        max_freq = 0
        best = 0

        for right, ch in enumerate(s):
            counts[ch] = counts.get(ch, 0) + 1
            max_freq = max(max_freq, counts[ch])

            while (right - left + 1) - max_freq > k:
                counts[s[left]] -= 1
                left += 1

            best = max(best, right - left + 1)

        return best
```
:::
