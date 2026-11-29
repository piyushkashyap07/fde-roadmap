# 210. Course Schedule II

- **Pattern:** Graphs (Topological Sort — 3-State DFS)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/course-schedule-ii/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=Akt3glAwyfY)

## Problem Idea

Return a valid topological ordering of all `numCourses` satisfying `prerequisites`, or `[]` if a cycle makes completion impossible.

---

## Intuition & Approaches

Use postorder DFS with two sets: `cycle` (currently on recursion stack) and `visited` (fully processed and already added to `order`):
- If `crs in cycle`: cycle found → return `False`.
- If `crs in visited`: already processed → return `True`.
- Recurse on every `pre` first, then append `crs` to `order` and add `crs` to `visited`.

::: details Optimal Python Solution — Time: O(V + E), Space: O(V + E)
```python
class Solution:
    def findOrder(self, numCourses: int, prerequisites: list[list[int]]) -> list[int]:
        prereqs: dict[int, list[int]] = {i: [] for i in range(numCourses)}
        for crs, pre in prerequisites:
            prereqs[crs].append(pre)

        order: list[int] = []
        visited: set[int] = set()
        cycle: set[int] = set()

        def dfs(crs: int) -> bool:
            if crs in cycle:
                return False
            if crs in visited:
                return True

            cycle.add(crs)
            for pre in prereqs[crs]:
                if not dfs(pre):
                    return False
            cycle.remove(crs)
            visited.add(crs)
            order.append(crs)
            return True

        for c in range(numCourses):
            if not dfs(c):
                return []
        return order
```

**FDE Connection:** Topological sort powers ETL/DAG dependency schedulers and workflow execution engines.
:::
