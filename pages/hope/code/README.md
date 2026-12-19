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

## Coding interview tips

1. **Ask about the language.** Check whether you can use your preferred language.
2. **Think out loud.** Let the interviewer know what you're thinking as you work through the problem.
3. **Clarify the input.** Can it contain negative values? Can values repeat?

## Problem-solving techniques

### Think on paper

- Work through an example on paper before writing code. Check that your solution gives the right result.
- Ask how your approach would handle a much larger input.
- Once you have a solution on paper, decide which data structures and algorithms you need to implement it.

### Big picture first, then details

- Describe the approach at a high level before getting into implementation details.
- Share your idea with the interviewer and ask if you should start coding it.

### Communicate well

- Think out loud as you work. Explain what you're trying and why so the interviewer can follow your reasoning.
