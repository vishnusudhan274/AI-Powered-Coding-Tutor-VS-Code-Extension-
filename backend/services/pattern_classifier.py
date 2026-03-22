# Pattern Classifier service
PATTERN_STRATEGIES = {
    "Hashmap": {
        "description": "Store values in a hash map for O(1) lookup",
        "when_to_use": "When you need to find pairs, complements, or avoid O(n²) nested lookup",
        "template": "Use a dictionary to map value → index/frequency as you iterate",
    },
    "Sliding Window": {
        "description": "Maintain a window over a sequence that expands/shrinks",
        "when_to_use": "Contiguous subarray/substring problems with a constraint",
        "template": "left=0, right moves forward; shrink left when constraint violated",
    },
    "Two Pointers": {
        "description": "Two indices moving toward or away from each other",
        "when_to_use": "Sorted arrays, palindrome checks, pair finding",
        "template": "left=0, right=n-1; move based on comparison",
    },
    "Binary Search": {
        "description": "Halve the search space each iteration",
        "when_to_use": "Sorted data, or when answer is monotonic (search on answer)",
        "template": "lo=0, hi=n-1; mid=(lo+hi)//2; adjust based on condition",
    },
    "BFS": {
        "description": "Level-by-level graph/tree traversal using a queue",
        "when_to_use": "Shortest path, level order, spreading from multiple sources",
        "template": "queue = deque([start]); while queue: process level",
    },
    "DFS/BFS": {
        "description": "Explore all connected components deeply or broadly",
        "when_to_use": "Connected components, islands, flood fill",
        "template": "DFS via recursion/stack; mark visited to avoid cycles",
    },
    "Dynamic Programming": {
        "description": "Break into overlapping subproblems, cache results",
        "when_to_use": "Optimization problems, counting ways, overlapping subproblems",
        "template": "Define dp[i], express dp[i] in terms of smaller subproblems",
    },
    "Backtracking": {
        "description": "Build solutions incrementally, abandon invalid paths",
        "when_to_use": "Permutations, combinations, constraint satisfaction",
        "template": "choose → recurse → unchoose (backtrack)",
    },
    "Stack": {
        "description": "LIFO structure for tracking state or matching",
        "when_to_use": "Matching brackets, monotonic stack, undo operations",
        "template": "Push on condition, pop when matched or violated",
    },
    "Sorting": {
        "description": "Sort first to make relationships obvious",
        "when_to_use": "Interval problems, greedy approaches that need order",
        "template": "Sort by key, then iterate with greedy logic",
    },
}

def get_pattern_strategy(pattern: str) -> dict:
    return PATTERN_STRATEGIES.get(pattern, {
        "description": "General algorithmic approach",
        "when_to_use": "Analyze the problem constraints",
        "template": "Think about what data structure fits the access pattern",
    })