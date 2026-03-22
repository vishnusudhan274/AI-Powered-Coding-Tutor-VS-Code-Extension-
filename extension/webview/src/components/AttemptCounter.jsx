// AttemptCounter component
export default function AttemptCounter({ attempts, maxLevel }) {
    return (
        <div style={styles.container}>
            <div style={styles.label}>Attempts</div>
            <div style={styles.count}>{attempts}</div>
            <div style={styles.hint}>Hint level {maxLevel}/6 unlocked</div>
        </div>
    );
}

const styles = {
    container: { textAlign: 'center', minWidth: '80px' },
    label: { fontSize: '10px', color: 'var(--vscode-descriptionForeground)', textTransform: 'uppercase', letterSpacing: '0.05em' },
    count: { fontSize: '28px', fontWeight: 700, color: 'var(--vscode-button-background)', lineHeight: 1.1 },
    hint: { fontSize: '10px', color: 'var(--vscode-descriptionForeground)', marginTop: '2px' },
};