# 846. Hand of Straights

- **Pattern:** Greedy + Min-Heap / Sorted Card Counts
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/hand-of-straights/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=amnrMCVd2YI)

## Problem Idea

Given an integer array `hand` and `groupSize`, return `True` if cards can be rearranged into groups of `groupSize` consecutive integers.

---

## Intuition & Approaches

First check `len(hand) % groupSize == 0`.
Count card frequencies in `count = Counter(hand)` and put unique card values into a min-heap. Always start forming a group from the **smallest available card** `first = min_heap[0]`: decrement `first, first + 1, ..., first + groupSize - 1`. If any required card has count `0`, return `False`; when a card's count hits `0`, verify it equals `min_heap[0]` and pop it!

::: details Optimal Python Solution — Time: O(n log n), Space: O(n)
```python
from collections import Counter
import heapq


class Solution:
    def isNStraightHand(self, hand: list[int], groupSize: int) -> bool:
        if len(hand) % groupSize != 0:
            return False

        count = Counter(hand)
        min_heap = list(count.keys())
        heapq.heapify(min_heap)

        while min_heap:
            first = min_heap[0]
            for val in range(first, first + groupSize):
                if count[val] == 0:
                    return False
                count[val] -= 1
                if count[val] == 0:
                    if val != min_heap[0]:
                        return False
                    heapq.heappop(min_heap)

        return True
```
:::
