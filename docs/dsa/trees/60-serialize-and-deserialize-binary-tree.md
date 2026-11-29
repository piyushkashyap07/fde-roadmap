# 297. Serialize and Deserialize Binary Tree

- **Pattern:** Trees (Preorder DFS Wire Format with `"N"` Null Markers)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/serialize-and-deserialize-binary-tree/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=u4JAi2JJhI8)

## Problem Idea

Design `serialize(root) -> str` and `deserialize(data) -> TreeNode | None` to encode any binary tree into a string and reconstruct the exact tree.

---

## Intuition & Approaches

Record **preorder traversal** (`root, left, right`) emitting `"N"` for every `None` child, joined by `","`. Because every `None` slot is explicitly marked, a single preorder stream uniquely determines the full tree structure during recursive reconstruction!

::: details Optimal Python Solution — Time: O(n), Space: O(n)
```python
class Codec:
    def serialize(self, root: "TreeNode | None") -> str:
        out: list[str] = []

        def dfs(node: "TreeNode | None") -> None:
            if not node:
                out.append("N")
                return
            out.append(str(node.val))
            dfs(node.left)
            dfs(node.right)

        dfs(root)
        return ",".join(out)

    def deserialize(self, data: str) -> "TreeNode | None":
        vals = data.split(",")
        idx = 0

        def dfs() -> "TreeNode | None":
            nonlocal idx
            if vals[idx] == "N":
                idx += 1
                return None
            node = TreeNode(int(vals[idx]))
            idx += 1
            node.left = dfs()
            node.right = dfs()
            return node

        return dfs()
```
:::
