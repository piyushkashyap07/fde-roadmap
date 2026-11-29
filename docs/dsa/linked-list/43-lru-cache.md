# 146. LRU Cache

- **Pattern:** Hash Map (`dict`) + Doubly Linked List
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/lru-cache/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=7ABFKPK2hD4)

## Problem Idea

Design a Least Recently Used (LRU) cache supporting:
- `get(key)`: Return the value if present, else `-1` (and mark `key` as most recently used).
- `put(key, value)`: Insert or update `key`. If capacity is exceeded, evict the **least recently used** key.

**Constraint:** Both operations must run in **$O(1)$ average time**.

---

## Intuition: Why Two Data Structures?

- A **`dict`** gives **$O(1)$ key lookup**, but doesn't track recency order on arbitrary middle updates in $O(1)$ like a doubly linked list does.
- A **Doubly Linked List** gives **$O(1)$ removal and insertion** at both ends when you already hold a pointer to the node, using dummy `left` (LRU) and `right` (MRU) sentinel nodes to eliminate edge-case `None` checks.
- Combine them: `cache[key] -> Node(key, val)`.

```mermaid
flowchart LR
    L["left (LRU Sentinel)"] <--> N1["Node(k2, v2)"]
    N1 <--> N2["Node(k1, v1)"]
    N2 <--> R["right (MRU Sentinel)"]
```

---

## Optimal Python Solution

::: details Optimal Python Solution ($O(1)$ get/put, $O(\text{capacity})$ Space)
```python
class Node:
    def __init__(self, key: int = 0, val: int = 0) -> None:
        self.key = key
        self.val = val
        self.prev: Node | None = None
        self.next: Node | None = None


class LRUCache:
    def __init__(self, capacity: int) -> None:
        self.cap = capacity
        self.cache: dict[int, Node] = {}
        # left.next = least recently used, right.prev = most recently used
        self.left = Node()
        self.right = Node()
        self.left.next = self.right
        self.right.prev = self.left

    def _remove(self, node: Node) -> None:
        prev_node, next_node = node.prev, node.next
        assert prev_node is not None and next_node is not None
        prev_node.next = next_node
        next_node.prev = prev_node

    def _insert_mru(self, node: Node) -> None:
        prev_node = self.right.prev
        assert prev_node is not None
        prev_node.next = node
        node.prev = prev_node
        node.next = self.right
        self.right.prev = node

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        node = self.cache[key]
        self._remove(node)
        self._insert_mru(node)
        return node.val

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self._remove(self.cache[key])
        node = Node(key, value)
        self.cache[key] = node
        self._insert_mru(node)

        if len(self.cache) > self.cap:
            lru = self.left.next
            assert lru is not None
            self._remove(lru)
            del self.cache[lru.key]
```

**Interview Follow-Up:** In Python standard library code, `collections.OrderedDict` implements this internally (`move_to_end`, `popitem(last=False)`), which is great to mention—after proving you can implement the doubly linked list from scratch!
:::
