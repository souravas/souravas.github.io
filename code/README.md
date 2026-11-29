# 🐍 Python Coding Interview Prep

| | |
| --- | --- |
| **[PATTERNS.md](PATTERNS.md)** | Start with [Choosing a Pattern](PATTERNS.md#choosing-a-pattern) to match the input constraints to an algorithm. |
| **[CHEATSHEET.md](CHEATSHEET.md)** | Look up Python syntax, library calls, and their costs. |

## Interview-day tips

1. **Clarify the contract.** Can values repeat? May you change the input? What should you return when there is no solution?
2. **Start with brute force.** Identify the repeated work that makes it slow.
3. **Explain why the shortcut works.** For a sliding window, say why moving the left edge cannot discard a better answer.
4. **Trace a boundary case.** Try an absent target, two equal values, or the smallest input the problem allows.
5. **State time and space costs.** Count temporary slices, recursive calls on the stack, and the returned output.

### Patterns to drill

Two pointers · Sliding window · Binary search · DFS/BFS · Dynamic programming · Backtracking ·
Monotonic stack · Heap / top-K · Prefix sum · Intervals · Union-Find

## The solution trees

- [AlgoMonster](https://github.com/souravas/code/tree/main/algomonster) groups standalone Python functions in syllabus order.
- [NeetCode](https://github.com/souravas/code/tree/main/neetcode) groups LeetCode submissions by topic and uses the judge's class and method names.

## Running the code

From the root of the solutions repository, run the Two Sum demo as a module. It prints the two indices, `[0, 3]`.

```console
python -m neetcode.arrays_hashes.two_sum
```
