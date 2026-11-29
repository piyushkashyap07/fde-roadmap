# 206. Reverse Linked List

- **Pattern:** Linked List (`prev` / `curr` / `nxt` Pointers)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/reverse-linked-list/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=G0_I-ZF0S38)

## Problem Idea

Given the `head` of a singly linked list, reverse the list and return the new head.

---

## Intuition & Approaches

### Iterative (`O(1)` Space — Preferred) vs. Recursive (`O(n)` Stack)
Maintain `prev = None` and `curr = head`. At each step save `nxt = curr.next`, flip `curr.next = prev`, then advance `prev = curr` and `curr = nxt`. When `curr` hits `None`, `prev` is the new head.

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def reverseList(self, head: "ListNode | None") -> "ListNode | None":
        prev, curr = None, head
        while curr:
            nxt = curr.next
            curr.next = prev
            prev = curr
            curr = nxt
        return prev
```
:::
