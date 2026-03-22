// HintPanel component
import HintCard from './HintCard';

const LEVEL_LABELS = {
    1: 'Understanding the problem',
    2: 'Brute force idea',
    3: 'Optimization insight',
    4: 'Algorithm & pattern',
    5: 'Pseudocode',
    6: '✅ Full solution',
};

export default function HintPanel({ hints, currentLevel, maxLevel, loading, onRequestHint, problem }) {
    const nextLevel = currentLevel + 1;
    const canUnlock = nextLevel <= maxLevel && !hints.find((h) => h.level === nextLevel);
    const needMoreAttempts = nextLevel > maxLevel;

    return (
        <div style={styles.container}>
            <div style={styles.sectionHeader}>
                <span style={styles.sectionTitle}>Hints</span>
                <span style={styles.levelIndicator}>Level {currentLevel} / 6</span>
            </div>

            {/* Progress bar */}
            <div style={styles.progressTrack}>
                <div style={{ ...styles.progressFill, width: `${(currentLevel / 6) * 100}%` }} />
            </div>

            {/* Rendered hints */}
            {hints.length === 0 && (
                <div style={styles.startPrompt}>
                    <p>Ready to start? Click below to get your first hint.</p>
                    <p style={styles.problemMeta}>
                        Pattern: <strong>{problem.pattern}</strong> | Optimal: <strong>{problem.optimal_complexity}</strong>
                    </p>
                </div>
            )}

            {hints.map((hint) => (
                <HintCard key={hint.level} level={hint.level} label={LEVEL_LABELS[hint.level]} text={hint.text} isLatest={hint.level === currentLevel} />
            ))}

            {/* Next hint button */}
            {canUnlock && (
                <button style={styles.nextBtn} onClick={onRequestHint} disabled={loading}>
                    {loading ? '⏳ Thinking...' : `💡 ${LEVEL_LABELS[nextLevel]}`}
                </button>
            )}

            {needMoreAttempts && currentLevel < 6 && (
                <div style={styles.locked}>
                    🔒 Save your code (Ctrl+S) to attempt the problem and unlock deeper hints.
                </div>
            )}
        </div>
    );
}

const styles = {
    container: { marginBottom: '16px' },
    sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
    sectionTitle: { fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--vscode-descriptionForeground)' },
    levelIndicator: { fontSize: '11px', color: 'var(--vscode-descriptionForeground)' },
    progressTrack: { height: '3px', background: 'var(--vscode-progressBar-background)', borderRadius: '2px', marginBottom: '14px', opacity: 0.3 },
    progressFill: { height: '100%', background: 'var(--vscode-button-background)', borderRadius: '2px', transition: 'width 0.4s ease', opacity: 1 },
    startPrompt: { fontSize: '13px', color: 'var(--vscode-descriptionForeground)', marginBottom: '12px' },
    problemMeta: { fontSize: '12px' },
    nextBtn: { width: '100%', padding: '10px', background: 'var(--vscode-button-secondaryBackground)', color: 'var(--vscode-button-secondaryForeground)', border: '1px solid var(--vscode-button-border, transparent)', borderRadius: '4px', cursor: 'pointer', fontSize: '13px', marginTop: '8px', textAlign: 'left' },
    locked: { fontSize: '12px', color: 'var(--vscode-descriptionForeground)', background: 'var(--vscode-textBlockQuote-background)', padding: '10px 12px', borderRadius: '4px', borderLeft: '3px solid var(--vscode-button-background)', marginTop: '8px' },
};