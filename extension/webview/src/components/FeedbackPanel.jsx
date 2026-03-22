// FeedbackPanel component
export default function FeedbackPanel({ analysis }) {
    if (!analysis) return null;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <span style={styles.title}>Code Analysis</span>
                <span style={{ ...styles.badge, color: analysis.is_optimal ? '#6a9955' : '#ce9178' }}>
                    {analysis.estimated_complexity}
                </span>
            </div>
            <p style={styles.feedback}>{analysis.feedback}</p>
            {analysis.suggestions && analysis.suggestions.length > 0 && (
                <ul style={styles.suggestions}>
                    {analysis.suggestions.map((s, i) => (
                        <li key={i} style={styles.suggestion}>{s}</li>
                    ))}
                </ul>
            )}
        </div>
    );
}

const styles = {
    container: { background: 'var(--vscode-textBlockQuote-background)', borderRadius: '6px', padding: '12px 14px', marginBottom: '12px' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
    title: { fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--vscode-descriptionForeground)' },
    badge: { fontSize: '11px', fontWeight: 600 },
    feedback: { fontSize: '13px', margin: '0 0 8px', lineHeight: 1.6 },
    suggestions: { margin: 0, paddingLeft: '16px' },
    suggestion: { fontSize: '12px', color: 'var(--vscode-descriptionForeground)', marginBottom: '4px', lineHeight: 1.5 },
};