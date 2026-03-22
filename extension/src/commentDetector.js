// Comment Detector module
class CommentDetector {
    constructor(api) {
        this.api = api;
        this._cache = new Map();
    }

    async detect(text) {
        // Match single-line comments: # two sum  or  // longest substring
        const patterns = [
            /^#\s*(.+)$/gm,
            /^\/\/\s*(.+)$/gm,
            /^\/\*\*?\s*(.+?)\s*\*?\*\/$/gm,
        ];

        const candidates = new Set();
        for (const pattern of patterns) {
            let match;
            while ((match = pattern.exec(text)) !== null) {
                const content = match[1].trim().toLowerCase();
                // Skip lines that look like actual code comments
                if (content.length > 3 && content.length < 80 && !content.includes('=') && !content.includes('{')) {
                    candidates.add(content);
                }
            }
        }

        for (const candidate of candidates) {
            if (this._cache.has(candidate)) {
                return this._cache.get(candidate);
            }
            try {
                const result = await this.api.detectProblem(candidate);
                if (result.found && result.confidence > 0.7) {
                    this._cache.set(candidate, result.problem);
                    return result.problem;
                }
            } catch (e) {
                // backend not running
            }
        }
        return null;
    }
}

module.exports = { CommentDetector };