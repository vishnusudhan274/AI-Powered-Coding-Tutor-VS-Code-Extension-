// HintCard component
export default function HintCard({ level, label, text, isLatest }) {
    return (
        <div style={{ ...styles.card, ...(isLatest ? styles.latest : styles.previous) }}>
            <div style={styles.cardHeader}>
                <span style={styles.levelBadge}>Level {level}</span>
                <span style={styles.label}>{label}</span>
            </div>
            <p style={styles.text}>{text}</p>
        </div>
    );
}

const styles = {
    card: { borderRadius: '6px', padding: '12px 14px', marginBottom: '10px', borderLeft: '3px solid transparent' },
    latest: { background: 'var(--vscode-editor-selectionBackground)', borderLeftColor: 'var(--vscode-button-background)' },
    previous: { background: 'var(--vscode-textBlockQuote-background)', opacity: 0.75 },
    cardHeader: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' },
    levelBadge: { fontSize: '10px', fontWeight: 700, background: 'var(--vscode-badge-background)', color: 'var(--vscode-badge-foreground)', padding: '2px 6px', borderRadius: '10px' },
    label: { fontSize: '11px', color: 'var(--vscode-descriptionForeground)', fontWeight: 600 },
    text: { margin: 0, fontSize: '13px', lineHeight: '1.6', color: 'var(--vscode-foreground)' },
};