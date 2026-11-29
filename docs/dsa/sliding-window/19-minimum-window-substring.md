# 76. Minimum Window Substring

- **Pattern:** Sliding Window (`have == need` Shrinkable Window)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/minimum-window-substring/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=jSto0O4AJbM)

## Problem Idea

Given strings `s` and `t`, return the **minimum-length substring** of `s` that contains every character in `t` (including duplicates). Return `""` if impossible.

---

## Intuition & Approaches

### Optimal: Track Satisfied Unique Characters (`have == need`)
1. Count required character frequencies in `need_map = Counter(t)`, with `need = len(need_map)`.
2. Expand `right`: add `s[right]` to `window`. Whenever `s[right] in need_map` and `window[c] == need_map[c]`, increment `have += 1`.
3. While `have == need` (valid window!), record the shortest `[left, right]` span, then shrink from `left` (decrementing `have` if `window[s[left]]` drops below `need_map[s[left]]`).

::: details Optimal Python Solution — Time: O(len(s) + len(t)), Space: O(len(s) + len(t))
```python
from collections import Counter


class Solution:
    def minWindow(self, s: str, t: str) -> str:
        if not t or len(t) > len(s):
            return ""

        need_map = Counter(t)
        window: dict[str, int] = {}
        have, need = 0, len(need_map)
        best_range = (-1, -1)
        best_len = float("inf")
        left = 0

        for right, ch in enumerate(s):
            window[ch] = window.get(ch, 0) + 1
            if ch in need_map and window[ch] == need_map[ch]:
                have += 1

            while have == need:
                if (right - left + 1) < best_len:
                    best_len = right - left + 1
                    best_range = (left, right)

                left_ch = s[left]
                window[left_ch] -= 1
                if left_ch in need_map and window[left_ch] < need_map[left_ch]:
                    have -= 1
                left += 1

        l, r = best_range
        return s[l : r + 1] if best_len != float("inf") else ""
```
:::
