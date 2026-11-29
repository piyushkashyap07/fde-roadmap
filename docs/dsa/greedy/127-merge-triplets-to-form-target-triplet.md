# 1899. Merge Triplets to Form Target Triplet

- **Pattern:** Greedy (Filter Overshooting Triplets)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/merge-triplets-to-form-target-triplet/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=kShkQLQZ9K4)

## Problem Idea

You can merge any two triplets `[a1, b1, c1]` and `[a2, b2, c2]` by taking elementwise `max`. Return `True` if you can obtain `target = [tx, ty, tz]`.

---

## Intuition & Approaches

Any triplet with `t[0] > target[0] or t[1] > target[1] or t[2] > target[2]` can **never** be used (taking `max` would permanently overshoot `target`).
Among the remaining safe triplets, simply check if all 3 target indices `{0, 1, 2}` appear with `t[i] == target[i]`.

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def mergeTriplets(self, triplets: list[list[int]], target: list[int]) -> bool:
        good: set[int] = set()

        for t in triplets:
            if t[0] > target[0] or t[1] > target[1] or t[2] > target[2]:
                continue
            for i, val in enumerate(t):
                if val == target[i]:
                    good.add(i)

        return len(good) == 3
```
:::
