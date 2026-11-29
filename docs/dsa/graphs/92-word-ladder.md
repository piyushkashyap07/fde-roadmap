# 127. Word Ladder

- **Pattern:** Graphs (Wildcard Pattern Adjacency + BFS Shortest Path)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/word-ladder/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=h9iTnkgv05E)

## Problem Idea

Transform `beginWord` to `endWord` changing **one letter at a time**, where every intermediate word must appear in `wordList`. Return the length of the shortest transformation sequence, or `0` if impossible.

---

## Intuition & Approaches

Comparing every pair of words takes `O(N^2 * L)`. Instead, bucket words by wildcard patterns (`"hot"` → `"*ot"`, `"h*t"`, `"ho*"`) in `O(N * L^2)`.
Then run **BFS** from `beginWord` (`length = 1`), expanding unvisited neighbors sharing any wildcard pattern until `endWord` is reached.

::: details Optimal Python Solution — Time: O(N * L^2), Space: O(N * L^2)
```python
from collections import defaultdict, deque


class Solution:
    def ladderLength(self, beginWord: str, endWord: str, wordList: list[str]) -> int:
        if endWord not in wordList:
            return 0

        nei: dict[str, list[str]] = defaultdict(list)
        wordList.append(beginWord)
        for word in wordList:
            for i in range(len(word)):
                pattern = word[:i] + "*" + word[i + 1 :]
                nei[pattern].append(word)

        visited = {beginWord}
        q: deque[str] = deque([beginWord])
        steps = 1

        while q:
            for _ in range(len(q)):
                word = q.popleft()
                if word == endWord:
                    return steps
                for i in range(len(word)):
                    pattern = word[:i] + "*" + word[i + 1 :]
                    for nxt in nei[pattern]:
                        if nxt not in visited:
                            visited.add(nxt)
                            q.append(nxt)
            steps += 1

        return 0
```
:::
