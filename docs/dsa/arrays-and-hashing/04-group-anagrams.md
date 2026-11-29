# 49. Group Anagrams

- **Pattern:** Arrays & Hashing (Canonical Key Grouping)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/group-anagrams/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=vzdNOK2oB2E)

## Problem Idea

Given an array of strings `strs`, group all anagrams together in any order.

---

## Intuition & Approaches

### 1. Sort Each Word as Key
Map `tuple(sorted(word))` → list of matching words.
- **Time:** `O(m * k log k)` where `m = len(strs)` and `k = max word length` · **Space:** `O(m * k)`

### 2. Optimal: 26-Length Character Count Tuple Key
For lowercase English letters (`a`–`z`), build a length-26 list `count = [0] * 26`, increment `count[ord(ch) - ord('a')]`, and convert `tuple(count)` into an immutable dictionary key.

::: details Optimal Python Solution — Time: O(m * k), Space: O(m * k)
```python
from collections import defaultdict


class Solution:
    def groupAnagrams(self, strs: list[str]) -> list[list[str]]:
        groups: dict[tuple[int, ...], list[str]] = defaultdict(list)

        for word in strs:
            count = [0] * 26
            for ch in word:
                count[ord(ch) - ord("a")] += 1
            groups[tuple(count)].append(word)

        return list(groups.values())
```

**Why `tuple(count)`:** Python `list` objects are unhashable and cannot be `dict` keys, whereas `tuple` is immutable and hashable.
:::
