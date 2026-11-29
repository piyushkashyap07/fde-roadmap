# 567. Permutation in String

- **Pattern:** Fixed-Size Sliding Window (26-Bucket Frequency Match)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/permutation-in-string/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=UbyhOgBN834)

## Problem Idea

Given two strings `s1` and `s2`, return `True` if `s2` contains a permutation (anagram) of `s1` as a contiguous substring.

---

## Intuition & Approaches

### Optimal: Fixed Window of Size `len(s1)` + `matches` Counter (`O(n)`)
Maintain two 26-element arrays `s1_count` and `s2_count` plus an integer `matches` tracking how many of the `26` letters currently have equal counts (`0..26`).
As the fixed window slides by 1 step, only **2** characters change (the incoming `s2[right]` and outgoing `s2[left]`), so updating `matches` takes **`O(1)`** per step! When `matches == 26`, return `True`.

::: details Optimal Python Solution — Time: O(len(s2)), Space: O(1)
```python
class Solution:
    def checkInclusion(self, s1: str, s2: str) -> bool:
        if len(s1) > len(s2):
            return False

        s1_count = [0] * 26
        s2_count = [0] * 26
        for i in range(len(s1)):
            s1_count[ord(s1[i]) - ord("a")] += 1
            s2_count[ord(s2[i]) - ord("a")] += 1

        matches = sum(1 for i in range(26) if s1_count[i] == s2_count[i])

        left = 0
        for right in range(len(s1), len(s2)):
            if matches == 26:
                return True

            idx_in = ord(s2[right]) - ord("a")
            s2_count[idx_in] += 1
            if s2_count[idx_in] == s1_count[idx_in]:
                matches += 1
            elif s2_count[idx_in] == s1_count[idx_in] + 1:
                matches -= 1

            idx_out = ord(s2[left]) - ord("a")
            s2_count[idx_out] -= 1
            if s2_count[idx_out] == s1_count[idx_out]:
                matches += 1
            elif s2_count[idx_out] == s1_count[idx_out] - 1:
                matches -= 1

            left += 1

        return matches == 26
```
:::
