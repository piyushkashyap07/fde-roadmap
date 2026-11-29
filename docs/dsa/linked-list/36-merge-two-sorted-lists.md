# 21. Merge Two Sorted Lists

- **Pattern:** Linked List (Dummy Sentinel Node)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/merge-two-sorted-lists/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=XIdigk956u0)

## Problem Idea

Merge two sorted singly linked lists `list1` and `list2` into one sorted list by splicing together their nodes.

---

## Intuition & Approaches

Create a dummy node `dummy = ListNode()` with `tail = dummy` so you never need special `if head is None` branches. Repeatedly attach the smaller of `list1` or `list2` to `tail.next`, then attach whichever list still has remaining nodes.

::: details Optimal Python Solution — Time: O(m + n), Space: O(1)
```python
class Solution:
    def mergeTwoLists(
        self, list1: "ListNode | None", list2: "ListNode | None"
    ) -> "ListNode | None":
        dummy = ListNode()
        tail = dummy

        while list1 and list2:
            if list1.val <= list2.val:
                tail.next = list1
                list1 = list1.next
            else:
                tail.next = list2
                list2 = list2.next
            tail = tail.next

        tail.next = list1 or list2
        return dummy.next
```
:::
