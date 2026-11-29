# 763. Partition Labels

- **Pattern:** Greedy (Last-Occurrence Boundary Expansion)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/partition-labels/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=B7m8UmZE-vw)

## Problem Idea

Partition string `s` into as many parts as possible so that each letter appears in **at most one part**. Return a list of the partition sizes.

---

## Intuition & Approaches

Precompute `last_idx[ch]` = last index of each character in `s`.
Scan `i = 0..len(s)-1` maintaining `size += 1` and `end = max(end, last_idx[s[i]])`. Whenever `i == end`, every character seen in the current slice has finished appearing—close the partition, append `size`, and reset `size = 0`!

::: details Optimal Python Solution — Time: O(n), Space: O(1) (26 chars)
```python
class Solution:
    def partitionLabels(self, s: str) -> list[int]:
        last_idx = {ch: i for i, ch in enumerate(s)}
        res: list[int] = []
        size = end = 0

        for i, ch in enumerate(s):
            size += 1
            end = max(end, last_idx[ch])
            if i == end:
                res.append(size)
                size = 0

        return res
```
:::
