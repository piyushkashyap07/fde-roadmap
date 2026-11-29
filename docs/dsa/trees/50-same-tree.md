# 100. Same Tree

- **Pattern:** Trees (Lockstep Recursive DFS)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/same-tree/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=vRbbcKXCxOw)

## Problem Idea

Given the roots of two binary trees `p` and `q`, return `True` if they have identical structure and node values.

---

## Intuition & Approaches

Compare in lockstep:
- Both `None` → `True`.
- One `None` or `p.val != q.val` → `False`.
- Otherwise recurse on `(p.left, q.left)` **and** `(p.right, q.right)`.

::: details Optimal Python Solution — Time: O(min(p, q)), Space: O(h)
```python
class Solution:
    def isSameTree(self, p: "TreeNode | None", q: "TreeNode | None") -> bool:
        if not p and not q:
            return True
        if not p or not q or p.val != q.val:
            return False
        return self.isSameTree(p.left, q.left) and self.isSameTree(p.right, q.right)
```
:::
