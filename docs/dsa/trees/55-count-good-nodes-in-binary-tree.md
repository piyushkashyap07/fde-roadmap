# 1448. Count Good Nodes in Binary Tree

- **Pattern:** Trees (Preorder DFS Carrying Path Max)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/count-good-nodes-in-binary-tree/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=7cp5imvDzl4)

## Problem Idea

A node `X` in a binary tree is **good** if on the path from `root` to `X`, no node has a value strictly greater than `X.val`. Return the count of good nodes.

---

## Intuition & Approaches

Pass `max_so_far` down a preorder DFS. At `node`, it is good iff `node.val >= max_so_far`. Update `new_max = max(max_so_far, node.val)` and recurse on left and right subtrees.

::: details Optimal Python Solution — Time: O(n), Space: O(h)
```python
class Solution:
    def goodNodes(self, root: "TreeNode") -> int:
        def dfs(node: "TreeNode | None", max_val: int) -> int:
            if not node:
                return 0
            count = 1 if node.val >= max_val else 0
            new_max = max(max_val, node.val)
            return count + dfs(node.left, new_max) + dfs(node.right, new_max)

        return dfs(root, root.val)
```
:::
