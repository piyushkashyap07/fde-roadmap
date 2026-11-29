# 2013. Detect Squares

- **Pattern:** Math & Geometry (Diagonal Point Hashing)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/detect-squares/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=bahebearrDc)

## Problem Idea

Design `DetectSquares` supporting `add([x, y])` (duplicates allowed) and `count([qx, qy])`—returning how many axis-aligned squares of **positive area** can be formed with `[qx, qy]` as one corner.

---

## Intuition & Approaches

Store `pts_count[(x, y)]` (multiplicity of each added point) and `pts_list`.
For `count((qx, qy))`, iterate over candidate **diagonal opposite** corners `(x, y)`:
- Valid diagonal for a positive-area square iff `abs(qx - x) == abs(qy - y)` and `x != qx`!
- The other two corners are uniquely fixed at `(x, qy)` and `(qx, y)`, so add `pts_count[(x, qy)] * pts_count[(qx, y)]`!

::: details Optimal Python Solution — Time: O(1) add, O(N) count, Space: O(N)
```python
from collections import defaultdict


class DetectSquares:
    def __init__(self) -> None:
        self.pts_count: dict[tuple[int, int], int] = defaultdict(int)
        self.pts: list[tuple[int, int]] = []

    def add(self, point: list[int]) -> None:
        p = (point[0], point[1])
        self.pts_count[p] += 1
        self.pts.append(p)

    def count(self, point: list[int]) -> int:
        qx, qy = point
        res = 0
        for x, y in self.pts:
            if abs(qy - y) != abs(qx - x) or x == qx or y == qy:
                continue
            res += self.pts_count[(x, qy)] * self.pts_count[(qx, y)]
        return res
```
:::
