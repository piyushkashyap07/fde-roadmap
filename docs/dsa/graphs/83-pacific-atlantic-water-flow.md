# 417. Pacific Atlantic Water Flow

- **Pattern:** Graphs (Reverse Multi-Source DFS from Borders)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/pacific-atlantic-water-flow/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=s-VkcjHqkGI)

## Problem Idea

Water can flow from a cell to a neighbor with `height <= current`. Return all `[r, c]` coordinates from which water can reach **both** the Pacific (top/left edges) and Atlantic (bottom/right edges).

---

## Intuition & Approaches

Instead of starting from every cell (`O((m*n)^2)`), reverse the flow! Start from the **ocean borders** and walk **uphill** (`heights[nr][nc] >= heights[r][c]`):
1. Collect all cells reachable from the Pacific top/left edges into `pac`.
2. Collect all cells reachable from the Atlantic bottom/right edges into `atl`.
3. Return `list(pac & atl)` (intersection!).

::: details Optimal Python Solution — Time: O(m * n), Space: O(m * n)
```python
class Solution:
    def pacificAtlantic(self, heights: list[list[int]]) -> list[list[int]]:
        rows, cols = len(heights), len(heights[0])
        pac: set[tuple[int, int]] = set()
        atl: set[tuple[int, int]] = set()

        def dfs(r: int, c: int, visited: set[tuple[int, int]], prev_h: int) -> None:
            if (
                (r, c) in visited
                or r < 0
                or r >= rows
                or c < 0
                or c >= cols
                or heights[r][c] < prev_h
            ):
                return
            visited.add((r, c))
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                dfs(r + dr, c + dc, visited, heights[r][c])

        for c in range(cols):
            dfs(0, c, pac, heights[0][c])
            dfs(rows - 1, c, atl, heights[rows - 1][c])
        for r in range(rows):
            dfs(r, 0, pac, heights[r][0])
            dfs(r, cols - 1, atl, heights[r][cols - 1])

        return [[r, c] for r, c in (pac & atl)]
```
:::
