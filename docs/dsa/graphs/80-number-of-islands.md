# 200. Number of Islands

- **Pattern:** Graphs (Grid BFS / DFS Flood Fill)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/number-of-islands/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=pV2kpPD66nE)

## Problem Idea

Given an `m x n` 2D grid of `'1'`s (land) and `'0'`s (water), count the number of disconnected islands.

---

## Intuition & Approaches

Scan every cell `(r, c)`. Whenever you find an unvisited `'1'`, increment `islands += 1` and run BFS (or DFS) to mark the entire connected landmass visited (either with a `visited` set or by mutating `grid[nr][nc] = '0'`).

::: details Optimal Python Solution — Time: O(m * n), Space: O(m * n)
```python
from collections import deque


class Solution:
    def numIslands(self, grid: list[list[str]]) -> int:
        if not grid:
            return 0

        rows, cols = len(grid), len(grid[0])
        islands = 0

        def bfs(sr: int, sc: int) -> None:
            q: deque[tuple[int, int]] = deque([(sr, sc)])
            grid[sr][sc] = "0"
            while q:
                r, c = q.popleft()
                for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == "1":
                        grid[nr][nc] = "0"
                        q.append((nr, nc))

        for r in range(rows):
            for c in range(cols):
                if grid[r][c] == "1":
                    islands += 1
                    bfs(r, c)

        return islands
```
:::
