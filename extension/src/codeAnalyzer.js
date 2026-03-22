// Code Analyzer module
class CodeAnalyzer {
    constructor(api) {
        this.api = api;
    }

    async analyze(problemId, code) {
        try {
            return await this.api.analyzeCode(problemId, code);
        } catch (e) {
            return null;
        }
    }

    // Local quick checks without backend
    quickCheck(code) {
        const issues = [];

        const nestedLoopPattern = /for .+:\s*\n(?:\s+.*\n)*?\s+for .+:/;
        if (nestedLoopPattern.test(code)) {
            issues.push({
                type: 'nested_loop',
                message: "You have a nested loop — that's O(n²). Can you reduce this with a hashmap or sliding window?",
            });
        }

        const recursionWithoutMemo = /def \w+\(.*\):[\s\S]*?\1\(/;
        if (recursionWithoutMemo.test(code) && !code.includes('@cache') && !code.includes('memo')) {
            issues.push({
                type: 'unoptimized_recursion',
                message: "Recursive solution detected without memoization. Are you recomputing the same subproblems?",
            });
        }

        return issues;
    }
}

module.exports = { CodeAnalyzer };