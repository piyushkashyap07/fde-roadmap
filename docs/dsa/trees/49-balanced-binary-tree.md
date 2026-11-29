# 110. Balanced Binary Tree

- **Pattern:** Trees (Bottom-Up `(is_balanced, height)`)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/balanced-binary-tree/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=QfJsau0ItOY)

## Problem Idea

Return `True` if a binary tree is **height-balanced** (for *every* node, `abs(height(left) - height(right)) <= 1`).

---

## Intuition & Approaches

Checking heights top-down repeats work (`O(n^2)`). A bottom-up postorder DFS returns `(balanced, height)` in one pass (`O(n)`): a node is balanced iff `left_bal`, `right_bal`, and `abs(left_h - right_h) <= 1`.

::: details Optimal Python Solution — Time: O(n), Space: O(h)
```python
class Solution:
    def isBalanced(self, root: "TreeNode | None") -> bool:
        def dfs(node: "TreeNode | None") -> tuple[bool, int]:
            if not node:
                return True, 0
            left_bal, left_h = dfs(node.left)
            right_bal, right_h = dfs(node.right)
            balanced = left_bal and right_bal and abs(left_h - right_h) <= 1
            return balanced, 1 + max(left_h, right_h)

        return dfs(root)[0]
```
:::
