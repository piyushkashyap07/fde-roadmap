# 269. Alien Dictionary

- **Pattern:** Advanced Graphs (Constraint Graph + Topological Sort)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/alien-dictionary/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=6kTZYvNNyps)

## Problem Idea

Given a list of words sorted lexicographically in an alien language, derive a valid character order—or return `""` if the ordering is inconsistent (cycle or invalid prefix like `["abc", "ab"]`).

---

## Intuition & Approaches

1. Collect every unique character into `adj = {c: set() for w in words for c in w}`.
2. Compare adjacent pairs `(w1, w2)`:
   - Find the first index `j` where `w1[j] != w2[j]`, and add directed edge `w1[j] -> w2[j]`, then `break`.
   - **Edge case:** if `len(w1) > len(w2)` and `w1[:len(w2)] == w2`, return `""` immediately (longer word before its prefix is invalid!).
3. Run postorder DFS topological sort (`visited[c] = True` while on stack / `False` when finalized); if a cycle occurs return `""`, else reverse the postorder list.

::: details Optimal Python Solution — Time: O(total chars), Space: O(unique chars^2)
```python
class Solution:
    def alienOrder(self, words: list[str]) -> str:
        adj: dict[str, set[str]] = {c: set() for w in words for c in w}

        for i in range(len(words) - 1):
            w1, w2 = words[i], words[i + 1]
            min_len = min(len(w1), len(w2))
            if len(w1) > len(w2) and w1[:min_len] == w2[:min_len]:
                return ""
            for j in range(min_len):
                if w1[j] != w2[j]:
                    adj[w1[j]].add(w2[j])
                    break

        visited: dict[str, bool] = {}  # True = active path (cycle), False = done
        res: list[str] = []

        def dfs(c: str) -> bool:
            if c in visited:
                return visited[c]
            visited[c] = True
            for nei in adj[c]:
                if dfs(nei):
                    return True
            visited[c] = False
            res.append(c)
            return False

        for c in adj:
            if dfs(c):
                return ""

        return "".join(reversed(res))
```
:::
