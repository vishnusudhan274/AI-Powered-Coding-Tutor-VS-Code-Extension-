// PatternBadge component
const PATTERN_COLORS = {
    'Hashmap': '#4ec9b0',
    'Sliding Window': '#9cdcfe',
    'Two Pointers': '#ce9178',
    'Binary Search': '#569cd6',
    'DFS/BFS': '#c586c0',
    'BFS': '#c586c0',
    'Dynamic Programming': '#dcdcaa',
    'Backtracking': '#f48771',
    'Stack': '#4fc1ff',
    'Sorting': '#b5cea8',
    default: '#858585',
};

const DIFF_COLORS = {
    Easy: '#6a9955',
    Medium: '#ce9178',
    Hard: '#f48771',
};

export default function PatternBadge({ pattern, category, difficulty }) {
    const color = PATTERN_COLORS[pattern] || PATTERN_COLORS.default;
    const diffColor = DIFF_COLORS[difficulty] || '#858585';

    return (
        <div style={styles.row}>
            <span style={{ ...styles.badge, color, borderColor: color }}>{pattern}</span>
            <span style={{ ...styles.badge, color: '#858585', borderColor: '#858585' }}>{category}</span>
            <span style={{ ...styles.badge, color: diffColor, borderColor: diffColor }}>{difficulty}</span>
        </div>
    );
}

const styles = {
    row: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
    badge: { fontSize: '11px', padding: '2px 8px', borderRadius: '12px', border: '1px solid', fontWeight: 500 },
};