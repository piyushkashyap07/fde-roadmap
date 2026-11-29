# 355. Design Twitter

- **Pattern:** Hash Map + K-Way Merge via Max-Heap
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/design-twitter/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=pNichitDD2E)

## Problem Idea

Design a simplified Twitter supporting `postTweet(userId, tweetId)`, `getNewsFeed(userId)` (10 most recent tweets from the user and people they follow), `follow`, and `unfollow`.

---

## Intuition & Approaches

Store `tweet_map[userId] -> list[(timestamp, tweetId)]` and `follow_map[followerId] -> set[followeeId]`.
For `getNewsFeed(userId)`:
- Push the **latest** tweet of `userId` and each followee onto a max-heap: `(-timestamp, tweetId, authorId, next_idx)`.
- Pop up to `10` times; whenever an author's tweet is popped and `next_idx >= 0`, push their next older tweet (`K`-way merge!).

::: details Optimal Python Solution — Time: O(k log k) per feed (k = followees), Space: O(users + tweets)
```python
from collections import defaultdict
import heapq


class Twitter:
    def __init__(self) -> None:
        self.time = 0
        self.tweets: dict[int, list[tuple[int, int]]] = defaultdict(list)
        self.following: dict[int, set[int]] = defaultdict(set)

    def postTweet(self, userId: int, tweetId: int) -> None:
        self.tweets[userId].append((self.time, tweetId))
        self.time -= 1  # negative timestamp turns min-heap into max-heap

    def getNewsFeed(self, userId: int) -> list[int]:
        feed: list[int] = []
        heap: list[tuple[int, int, int, int]] = []

        authors = self.following[userId] | {userId}
        for uid in authors:
            if self.tweets[uid]:
                idx = len(self.tweets[uid]) - 1
                ts, tid = self.tweets[uid][idx]
                heap.append((ts, tid, uid, idx - 1))

        heapq.heapify(heap)
        while heap and len(feed) < 10:
            _, tid, uid, idx = heapq.heappop(heap)
            feed.append(tid)
            if idx >= 0:
                ts, next_tid = self.tweets[uid][idx]
                heapq.heappush(heap, (ts, next_tid, uid, idx - 1))

        return feed

    def follow(self, followerId: int, followeeId: int) -> None:
        if followerId != followeeId:
            self.following[followerId].add(followeeId)

    def unfollow(self, followerId: int, followeeId: int) -> None:
        self.following[followerId].discard(followeeId)
```
:::
