# 207. Course Schedule

- **Pattern:** Graphs (DFS Cycle Detection in Directed Graph)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/course-schedule/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=EgI5nU9etnU)

## Problem Idea

Given `numCourses` (`0..n-1`) and `prerequisites = [[a, b], ...]` (`b` must be taken before `a`), return `True` if it is possible to finish all courses (i.e., **no cycle** in the prerequisite graph).

---

## Intuition & Approaches

Build an adjacency map `prereqs[crs] -> list[pre]`. Run DFS tracking `visiting` (current recursion path):
- If `crs in visiting`, we hit a **cycle** → return `False`.
- If `prereqs[crs] == []`, all prerequisites are already verified clean → return `True`.
- After verifying all prerequisites, clear `prereqs[crs] = []` (memoization!) so each node is verified at most once.

::: details Optimal Python Solution — Time: O(V + E), Space: O(V + E)
```python
class Solution:
    def canFinish(self, numCourses: int, prerequisites: list[list[int]]) -> bool:
        prereqs: dict[int, list[int]] = {i: [] for i in range(numCourses)}
        for crs, pre in prerequisites:
            prereqs[crs].append(pre)

        visiting: set[int] = set()

        def dfs(crs: int) -> bool:
            if crs in visiting:
                return False
            if not prereqs[crs]:
                return True

            visiting.add(crs)
            for pre in prereqs[crs]:
                if not dfs(pre):
                    return False
            visiting.remove(crs)
            prereqs[crs] = []  # mark verified
            return True

        return all(dfs(c) for c in range(numCourses))
```
:::
