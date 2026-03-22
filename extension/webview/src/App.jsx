import { useState } from 'react';
import HintPanel from './components/HintPanel';
import FeedbackPanel from './components/FeedbackPanel';
import PatternBadge from './components/PatternBadge';
import AttemptCounter from './components/AttemptCounter';

const BACKEND = 'http://localhost:8000';

export default function App() {
    const [query, setQuery] = useState('');
    const [problem, setProblem] = useState(null);
    const [hints, setHints] = useState([]);
    const [currentLevel, setCurrentLevel] = useState(0);
    const [attempts, setAttempts] = useState(0);
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(false);
    const [hintLoading, setHintLoading] = useState(false);
    const [error, setError] = useState(null);
    const [code, setCode] = useState('');

    const maxLevel = attempts === 0 ? 2 : attempts === 1 ? 3 : attempts === 2 ? 4 : attempts === 3 ? 5 : 6;

    async function handleDetect() {
        if (!query.trim()) return;
        setLoading(true);
        setError(null);
        setProblem(null);
        setHints([]);
        setCurrentLevel(0);
        setAttempts(0);
        setAnalysis(null);

        try {
            const res = await fetch(`${BACKEND}/problems/detect`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ comment: query }),
            });
            const data = await res.json();
            if (data.found) {
                setProblem(data.problem);
            } else {
                setError(`No problem found for "${query}". Try a different name.`);
            }
        } catch (e) {
            setError('Cannot reach backend. Make sure FastAPI is running on port 8000.');
        }
        setLoading(false);
    }

    async function handleRequestHint() {
        if (!problem || hintLoading) return;
        const nextLevel = currentLevel + 1;
        if (nextLevel > maxLevel) return;

        setHintLoading(true);
        try {
            const res = await fetch(`${BACKEND}/hints/get`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    problem_id: problem.id,
                    level: nextLevel,
                    user_code: code,
                    attempt_count: attempts,
                }),
            });
            const data = await res.json();
            setHints((prev) => [...prev, { level: nextLevel, text: data.hint, patternRevealed: data.pattern_revealed }]);
            setCurrentLevel(nextLevel);
        } catch (e) {
            setError('Failed to get hint. Check backend.');
        }
        setHintLoading(false);
    }

    async function handleAnalyze() {
        if (!problem || !code.trim()) return;
        try {
            const res = await fetch(`${BACKEND}/analysis/analyze`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    problem_id: problem.id,
                    code,
                    language: 'python',
                }),
            });
            const data = await res.json();
            setAnalysis(data);
            setAttempts((a) => a + 1);
        } catch (e) {
            setError('Analysis failed. Check backend.');
        }
    }

    function handleKeyDown(e) {
        if (e.key === 'Enter') handleDetect();
    }

    return (
        <div style={styles.page}>
            <div style={styles.container}>

                {/* Header */}
                <div style={styles.header}>
                    <span style={styles.logo}>💡</span>
                    <h1 style={styles.title}>LeetCode AI Tutor</h1>
                </div>

                {/* Search bar */}
                <div style={styles.searchRow}>
                    <input
                        style={styles.input}
                        placeholder="Type a problem name... e.g. two sum"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={handleKeyDown}
                    />
                    <button style={styles.searchBtn} onClick={handleDetect} disabled={loading}>
                        {loading ? '...' : 'Detect'}
                    </button>
                </div>

                {error && <div style={styles.error}>{error}</div>}

                {!problem && !error && (
                    <div style={styles.examples}>
                        <p style={styles.examplesTitle}>Try these:</p>
                        {['two sum', 'longest substring without repeating characters', 'binary tree level order traversal', 'maximum subarray', 'number of islands'].map((ex) => (
                            <span
                                key={ex}
                                style={styles.chip}
                                onClick={() => { setQuery(ex); }}
                            >
                                {ex}
                            </span>
                        ))}
                    </div>
                )}

                {problem && (
                    <>
                        {/* Problem header */}
                        <div style={styles.problemHeader}>
                            <div>
                                <h2 style={styles.problemTitle}>{problem.title}</h2>
                                <PatternBadge pattern={problem.pattern} category={problem.category} difficulty={problem.difficulty} />
                            </div>
                            <AttemptCounter attempts={attempts} maxLevel={maxLevel} />
                        </div>

                        {/* Two column layout */}
                        <div style={styles.columns}>

                            {/* LEFT — code editor */}
                            <div style={styles.leftCol}>
                                <div style={styles.colHeader}>Your Code</div>
                                <textarea
                                    style={styles.codeEditor}
                                    placeholder={`# Write your solution for ${problem.title} here...\n\ndef solution():\n    pass`}
                                    value={code}
                                    onChange={(e) => setCode(e.target.value)}
                                    spellCheck={false}
                                />
                                <button style={styles.analyzeBtn} onClick={handleAnalyze} disabled={!code.trim()}>
                                    🔍 Analyze My Code
                                </button>
                                {analysis && <FeedbackPanel analysis={analysis} />}
                            </div>

                            {/* RIGHT — hints */}
                            <div style={styles.rightCol}>
                                <div style={styles.colHeader}>Hints & Guidance</div>
                                <HintPanel
                                    hints={hints}
                                    currentLevel={currentLevel}
                                    maxLevel={maxLevel}
                                    loading={hintLoading}
                                    onRequestHint={handleRequestHint}
                                    problem={problem}
                                />
                            </div>

                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: '100vh',
        background: '#0d1117',
        color: '#e6edf3',
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        padding: '24px 16px',
    },
    container: {
        maxWidth: '1100px',
        margin: '0 auto',
    },
    header: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '24px',
    },
    logo: { fontSize: '32px' },
    title: { fontSize: '24px', fontWeight: 700, margin: 0, color: '#e6edf3' },
    searchRow: {
        display: 'flex',
        gap: '8px',
        marginBottom: '16px',
    },
    input: {
        flex: 1,
        padding: '10px 14px',
        background: '#161b22',
        border: '1px solid #30363d',
        borderRadius: '6px',
        color: '#e6edf3',
        fontSize: '14px',
        outline: 'none',
    },
    searchBtn: {
        padding: '10px 20px',
        background: '#238636',
        color: '#fff',
        border: 'none',
        borderRadius: '6px',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: 600,
    },
    error: {
        background: '#2d1b1b',
        border: '1px solid #f85149',
        color: '#f85149',
        padding: '10px 14px',
        borderRadius: '6px',
        fontSize: '13px',
        marginBottom: '16px',
    },
    examples: { marginBottom: '24px' },
    examplesTitle: { fontSize: '13px', color: '#8b949e', marginBottom: '10px' },
    chip: {
        display: 'inline-block',
        background: '#161b22',
        border: '1px solid #30363d',
        borderRadius: '20px',
        padding: '4px 12px',
        fontSize: '12px',
        color: '#58a6ff',
        cursor: 'pointer',
        marginRight: '8px',
        marginBottom: '8px',
    },
    problemHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '20px',
        padding: '16px',
        background: '#161b22',
        borderRadius: '8px',
        border: '1px solid #30363d',
    },
    problemTitle: { fontSize: '18px', fontWeight: 700, margin: '0 0 8px', color: '#e6edf3' },
    columns: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '16px',
    },
    leftCol: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
    },
    rightCol: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
    },
    colHeader: {
        fontSize: '12px',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        color: '#8b949e',
        marginBottom: '4px',
    },
    codeEditor: {
        width: '100%',
        minHeight: '320px',
        background: '#0d1117',
        border: '1px solid #30363d',
        borderRadius: '6px',
        color: '#e6edf3',
        fontFamily: "'Fira Code', 'Cascadia Code', monospace",
        fontSize: '13px',
        padding: '12px',
        resize: 'vertical',
        outline: 'none',
        lineHeight: 1.6,
        boxSizing: 'border-box',
    },
    analyzeBtn: {
        padding: '10px',
        background: '#1f6feb',
        color: '#fff',
        border: 'none',
        borderRadius: '6px',
        cursor: 'pointer',
        fontSize: '13px',
        fontWeight: 600,
    },
};