# 286. Walls and Gates

- **Pattern:** Graphs (Multi-Source BFS from All Gates)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/walls-and-gates/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=e69C6xhiSQE)

## Problem Idea

Fill each empty room (`INF = 2147483647`) in an `m x n` grid (`-1` wall, `0` gate) with the distance to its **nearest** gate.

---

## Intuition & Approaches

Instead of running BFS from every empty room, enqueue **all gates (`0`) simultaneously** into `q` and run one multi-source BFS outward layer-by-layer (`dist = 1, 2, ...`). Because BFS visits shortest paths first, the first time an `INF` cell is reached is guaranteed to be its shortest distance to any gate!

::: details Optimal Python Solution — Time: O(m * n), Space: O(m * n)
```python
from collections import deque


class Solution:
    def wallsAndGates(self, rooms: list[list[int]]) -> None:
        rows, cols = len(rooms), len(rooms[0])
        visited: set[tuple[int, int]] = set()
        q: deque[tuple[int, int]] = deque()

        for r in range(rows):
            for c in range(cols):
                if rooms[r][c] == 0:
                    q.append((r, c))
                    visited.add((r, c))

        dist = 0
        while q:
            for _ in range(len(q)):
                r, c = q.popleft()
                rooms[r][c] = dist
                for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nr, nc = r + dr, c + dc
                    if (
                        0 <= nr < rows
                        and 0 <= nc < cols
                        and (nr, nc) not in visited
                        and rooms[nr][nc] != -1
                    ):
                        visited.add((nr, nc))
                        q.append((nr, nc))
            dist += 1
```
:::
