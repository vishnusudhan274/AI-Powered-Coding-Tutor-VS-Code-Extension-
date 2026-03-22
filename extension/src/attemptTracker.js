// Attempt Tracker module
class AttemptTracker {
    constructor() {
        this._attempts = new Map();
    }

    init(problemId) {
        if (!this._attempts.has(problemId)) {
            this._attempts.set(problemId, 0);
        }
    }

    increment(problemId) {
        const current = this._attempts.get(problemId) || 0;
        this._attempts.set(problemId, current + 1);
        return current + 1;
    }

    getAttempts(problemId) {
        return this._attempts.get(problemId) || 0;
    }

    // Max hint level allowed based on attempts
    maxHintLevel(problemId) {
        const attempts = this.getAttempts(problemId);
        if (attempts === 0) return 2;
        if (attempts === 1) return 3;
        if (attempts === 2) return 4;
        if (attempts === 3) return 5;
        return 6; // full solution unlocked after 4+ attempts
    }
}

module.exports = { AttemptTracker };