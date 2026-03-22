// Extension entry point
const vscode = require('vscode');
const { CommentDetector } = require('./commentDetector');
const { WebviewProvider } = require('./webviewProvider');
const { AttemptTracker } = require('./attemptTracker');
const { CodeAnalyzer } = require('./codeAnalyzer');
const { ApiClient } = require('./apiClient');

let webviewProvider = null;
let currentProblem = null;

function activate(context) {
    const config = vscode.workspace.getConfiguration('leetcodeTutor');
    const backendUrl = config.get('backendUrl') || 'http://localhost:8000';

    const api = new ApiClient(backendUrl);
    const tracker = new AttemptTracker();
    const detector = new CommentDetector(api);
    const analyzer = new CodeAnalyzer(api);
    webviewProvider = new WebviewProvider(context.extensionUri, api, tracker);

    // Command: open panel
    context.subscriptions.push(
        vscode.commands.registerCommand('leetcodeTutor.openPanel', () => {
            webviewProvider.createOrShow();
        })
    );

    // Command: next hint
    context.subscriptions.push(
        vscode.commands.registerCommand('leetcodeTutor.nextHint', async () => {
            if (!currentProblem) return;
            const attempts = tracker.getAttempts(currentProblem.id);
            webviewProvider.requestNextHint(currentProblem, attempts);
        })
    );

    // Watch for comment changes — detect problem name
    const changeDisposable = vscode.workspace.onDidChangeTextDocument(
        debounce(async (event) => {
            const editor = vscode.window.activeTextEditor;
            if (!editor || event.document !== editor.document) return;

            const text = event.document.getText();
            const detected = await detector.detect(text);

            if (detected && (!currentProblem || currentProblem.id !== detected.id)) {
                currentProblem = detected;
                tracker.init(detected.id);
                webviewProvider.createOrShow();
                webviewProvider.setProblem(detected);
                vscode.window.showInformationMessage(
                    `LeetCode Tutor: Detected "${detected.title}" — panel opened!`
                );
            }
        }, 800)
    );

    // Watch for saves — treat as attempt
    const saveDisposable = vscode.workspace.onDidSaveTextDocument(async (doc) => {
        if (!currentProblem) return;
        tracker.increment(currentProblem.id);
        const code = doc.getText();
        const attempts = tracker.getAttempts(currentProblem.id);
        const analysis = await analyzer.analyze(currentProblem.id, code);
        webviewProvider.sendAnalysis(analysis, attempts);
    });

    context.subscriptions.push(changeDisposable, saveDisposable);
    console.log('LeetCode AI Tutor activated');
}

function deactivate() { }

function debounce(fn, delay) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
    };
}

module.exports = { activate, deactivate };