# 124. Binary Tree Maximum Path Sum

- **Pattern:** Trees (Postorder Gain + Split-at-Node Max)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/binary-tree-maximum-path-sum/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=Hr5cWUld4vU)

## Problem Idea

Find the maximum sum of any non-empty path in a binary tree (a path can start and end at any nodes, visiting each node at most once). Node values may be negative.

---

## Intuition & Approaches

At each `node`, distinguish two numbers:
1. **Path splitting *through* `node` (cannot continue upward):** `node.val + left_gain + right_gain` → updates global `best`.
2. **Single-branch gain returned *to parent*:** `node.val + max(left_gain, right_gain)` (clamping negative child gains with `max(0, ...)` so we never carry a negative branch!).

::: details Optimal Python Solution — Time: O(n), Space: O(h)
```python
class Solution:
    def maxPathSum(self, root: "TreeNode") -> int:
        best = root.val

        def max_gain(node: "TreeNode | None") -> int:
            nonlocal best
            if not node:
                return 0

            left_gain = max(max_gain(node.left), 0)
            right_gain = max(max_gain(node.right), 0)

            best = max(best, node.val + left_gain + right_gain)
            return node.val + max(left_gain, right_gain)

        max_gain(root)
        return best
```
:::
