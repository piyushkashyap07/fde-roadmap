# 787. Cheapest Flights Within K Stops

- **Pattern:** Advanced Graphs (Bellman-Ford Bounded by `k + 1` Edges)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/cheapest-flights-within-k-stops/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=5eIK3zUdYmE)

## Problem Idea

Find the cheapest flight price from `src` to `dst` using **at most `k` stops** (`k + 1` edges), or `-1` if no route exists.

---

## Intuition & Approaches

Standard Dijkstra gets tricky because a slightly more expensive path with *fewer* stops can later beat a cheaper path that runs out of stops.
**Bellman-Ford** handles the hop limit naturally:
- Relax all edges `k + 1` times using a `tmp_prices = prices.copy()` snapshot each round (so updates within the same round never cascade more than 1 edge!).

::: details Optimal Python Solution — Time: O(k * E), Space: O(V)
```python
class Solution:
    def findCheapestPrice(
        self, n: int, flights: list[list[int]], src: int, dst: int, k: int
    ) -> int:
        prices = [float("inf")] * n
        prices[src] = 0

        for _ in range(k + 1):
            tmp = prices.copy()
            for u, v, cost in flights:
                if prices[u] == float("inf"):
                    continue
                if prices[u] + cost < tmp[v]:
                    tmp[v] = prices[u] + cost
            prices = tmp

        return -1 if prices[dst] == float("inf") else int(prices[dst])
```
:::
