# 23. Merge K Sorted Lists

- **Pattern:** Linked List (Divide & Conquer Pairwise Merge)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/merge-k-sorted-lists/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=q5a5OiGbT6Q)

## Problem Idea

Given an array of `k` sorted linked lists, merge all of them into one sorted linked list and return its head.

---

## Intuition & Approaches

### Optimal: Pairwise Merge Like Merge Sort (`O(N log k)`)
Merging lists one-by-one into a growing accumulator takes `O(N * k)`. Instead, merge adjacent pairs `(lists[i], lists[i + 1])` each round—halving the number of lists (`k → k/2 → k/4 → 1`) in `log k` rounds!
*(Alternative: Min-heap of size `k` also runs in `O(N log k)`.)*

::: details Optimal Python Solution — Time: O(N log k), Space: O(1) extra (iterative merge)
```python
class Solution:
    def mergeKLists(self, lists: list["ListNode | None"]) -> "ListNode | None":
        if not lists:
            return None

        while len(lists) > 1:
            merged: list["ListNode | None"] = []
            for i in range(0, len(lists), 2):
                l1 = lists[i]
                l2 = lists[i + 1] if (i + 1) < len(lists) else None
                merged.append(self._merge_two(l1, l2))
            lists = merged

        return lists[0]

    def _merge_two(
        self, l1: "ListNode | None", l2: "ListNode | None"
    ) -> "ListNode | None":
        dummy = ListNode()
        tail = dummy
        while l1 and l2:
            if l1.val <= l2.val:
                tail.next = l1
                l1 = l1.next
            else:
                tail.next = l2
                l2 = l2.next
            tail = tail.next
        tail.next = l1 or l2
        return dummy.next
```
:::
