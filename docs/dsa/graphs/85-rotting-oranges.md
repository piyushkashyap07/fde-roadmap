# 994. Rotting Oranges

- **Pattern:** Graphs (Multi-Source BFS)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/rotting-oranges/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=y704fEOx0s0)

## Problem Idea

In a grid (`0` empty, `1` fresh, `2` rotten), every minute fresh oranges adjacent to a rotten orange become rotten. Return minimum minutes until zero fresh oranges remain, or `-1` if impossible.

---

## Intuition & Approaches

Enqueue **all initially rotten oranges** into `q` at minute `0` and count `fresh`. Run level-by-level BFS while `q and fresh > 0`, decrementing `fresh` as each neighbor rots. Return `minutes` if `fresh == 0` else `-1`.

::: details Optimal Python Solution — Time: O(m * n), Space: O(m * n)
```python
from collections import deque


class Solution:
    def orangesRotting(self, grid: list[list[int]]) -> int:
        rows, cols = len(grid), len(grid[0])
        q: deque[tuple[int, int]] = deque()
        fresh = 0

        for r in range(rows):
            for c in range(cols):
                if grid[r][c] == 1:
                    fresh += 1
                elif grid[r][c] == 2:
                    q.append((r, c))

        minutes = 0
        while q and fresh > 0:
            for _ in range(len(q)):
                r, c = q.popleft()
                for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                        grid[nr][nc] = 2
                        fresh -= 1
                        q.append((nr, nc))
            minutes += 1

        return minutes if fresh == 0 else -1
```
:::
