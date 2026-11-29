# 572. Subtree of Another Tree

- **Pattern:** Trees (Traverse + `isSameTree` Helper)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/subtree-of-another-tree/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=E36O5SWp-LE)

## Problem Idea

Return `True` if `root` contains a subtree with identical structure and node values to `subRoot`.

---

## Intuition & Approaches

- If `not subRoot`, `True` (an empty tree is a subtree of any tree).
- If `not root`, `False`.
- If `same_tree(root, subRoot)`, return `True`; otherwise check `isSubtree(root.left, subRoot) or isSubtree(root.right, subRoot)`.

::: details Optimal Python Solution — Time: O(|root| * |subRoot|), Space: O(h)
```python
class Solution:
    def isSubtree(self, root: "TreeNode | None", subRoot: "TreeNode | None") -> bool:
        if not subRoot:
            return True
        if not root:
            return False
        if self._same_tree(root, subRoot):
            return True
        return self.isSubtree(root.left, subRoot) or self.isSubtree(root.right, subRoot)

    def _same_tree(self, p: "TreeNode | None", q: "TreeNode | None") -> bool:
        if not p and not q:
            return True
        if not p or not q or p.val != q.val:
            return False
        return self._same_tree(p.left, q.left) and self._same_tree(p.right, q.right)
```
:::
