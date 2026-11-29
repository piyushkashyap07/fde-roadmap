# 55. Jump Game

- **Pattern:** Greedy (Backwards Goal Shifting / Furthest Reach)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/jump-game/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=Yan0cv2cLy8)

## Problem Idea

Given `nums` where `nums[i]` is your maximum jump length from index `i`, return `True` if you can reach the last index starting from index `0`.

---

## Intuition & Approaches

Walk backward from `goal = len(nums) - 1`: if index `i` can reach `goal` (`i + nums[i] >= goal`), pull `goal = i` closer. At the end, return `goal == 0`!

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def canJump(self, nums: list[int]) -> bool:
        goal = len(nums) - 1
        for i in range(len(nums) - 2, -1, -1):
            if i + nums[i] >= goal:
                goal = i
        return goal == 0
```
:::
