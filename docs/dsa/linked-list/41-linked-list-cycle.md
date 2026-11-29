# 141. Linked List Cycle

- **Pattern:** Linked List (Floyd's Tortoise & Hare)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/linked-list-cycle/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=gBTe7lFR3vc)

## Problem Idea

Given `head`, return `True` if the linked list contains a cycle, else `False`. Aim for `O(1)` memory.

---

## Intuition & Approaches

### 1. Hash Set (`O(n)` Space)
Store visited node objects in a `set`.

### 2. Optimal: Fast & Slow Pointers (`O(1)` Space)
Move `slow` by 1 step and `fast` by 2 steps. If a cycle exists, `fast` closes the gap by 1 each step and is guaranteed to meet `slow` (`slow == fast`). If `fast` or `fast.next` hits `None`, there is no cycle.

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def hasCycle(self, head: "ListNode | None") -> bool:
        slow = fast = head
        while fast and fast.next:
            slow = slow.next
            fast = fast.next.next
            if slow == fast:
                return True
        return False
```
:::
