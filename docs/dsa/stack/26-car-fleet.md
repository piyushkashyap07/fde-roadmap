# 853. Car Fleet

- **Pattern:** Stack + Sorting by Position
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/car-fleet/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=Pr6T-3yB9RM)

## Problem Idea

Cars start at positions `position[i]` with speeds `speed[i]` heading toward `target`. A faster car behind a slower car catches up and joins its fleet (moving at the slower car's speed). Return the total number of fleets arriving at `target`.

---

## Intuition & Approaches

### Optimal: Sort Closest-to-Target First + Arrival Times Stack (`O(n log n)`)
1. Pair `(pos, spd)` and sort by `pos` **descending** (closest to `target` first).
2. Compute arrival time `time = (target - pos) / spd`.
3. Push `time` onto `stack`. If `len(stack) >= 2` and `stack[-1] <= stack[-2]`, the trailing car catches up before `target` and merges—so `stack.pop()` it!
4. `len(stack)` equals the final number of fleets.

::: details Optimal Python Solution — Time: O(n log n), Space: O(n)
```python
class Solution:
    def carFleet(self, target: int, position: list[int], speed: list[int]) -> int:
        cars = sorted(zip(position, speed), reverse=True)
        stack: list[float] = []

        for pos, spd in cars:
            arrival = (target - pos) / spd
            stack.append(arrival)
            if len(stack) >= 2 and stack[-1] <= stack[-2]:
                stack.pop()

        return len(stack)
```
:::
