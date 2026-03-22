// Webview Provider module
const vscode = require('vscode');
const path = require('path');
const fs = require('fs');

class WebviewProvider {
    constructor(extensionUri, api, tracker) {
        this.extensionUri = extensionUri;
        this.api = api;
        this.tracker = tracker;
        this._panel = null;
        this._currentProblem = null;
        this._currentHintLevel = 1;
    }

    createOrShow() {
        if (this._panel) {
            this._panel.reveal(vscode.ViewColumn.Two);
            return;
        }

        this._panel = vscode.window.createWebviewPanel(
            'leetcodeTutor',
            'LeetCode AI Tutor',
            vscode.ViewColumn.Two,
            {
                enableScripts: true,
                localResourceRoots: [
                    vscode.Uri.joinPath(this.extensionUri, 'webview', 'dist'),
                ],
                retainContextWhenHidden: true,
            }
        );

        this._panel.webview.html = this._getHtml();

        this._panel.webview.onDidReceiveMessage(async (msg) => {
            await this._handleMessage(msg);
        });

        this._panel.onDidDispose(() => {
            this._panel = null;
        });
    }

    async _handleMessage(msg) {
        switch (msg.type) {
            case 'requestHint': {
                const maxLevel = this.tracker.maxHintLevel(this._currentProblem?.id);
                const level = Math.min(msg.level, maxLevel);
                const editor = vscode.window.activeTextEditor;
                const code = editor ? editor.document.getText() : '';
                const attempts = this.tracker.getAttempts(this._currentProblem?.id);

                try {
                    const hint = await this.api.getHint(this._currentProblem.id, level, code, attempts);
                    this._send({ type: 'hintResponse', hint, level, maxLevel });
                } catch (e) {
                    this._send({ type: 'error', message: 'Backend not reachable. Is FastAPI running?' });
                }
                break;
            }

            case 'analyzeCode': {
                const editor = vscode.window.activeTextEditor;
                if (!editor || !this._currentProblem) return;
                const code = editor.document.getText();
                try {
                    const analysis = await this.api.analyzeCode(this._currentProblem.id, code);
                    this._send({ type: 'analysisResponse', analysis });
                } catch (e) {
                    this._send({ type: 'error', message: 'Analysis failed.' });
                }
                break;
            }

            case 'ready': {
                if (this._currentProblem) {
                    this.setProblem(this._currentProblem);
                }
                break;
            }
        }
    }

    setProblem(problem) {
        this._currentProblem = problem;
        this._currentHintLevel = 1;
        const maxLevel = this.tracker.maxHintLevel(problem.id);
        const attempts = this.tracker.getAttempts(problem.id);
        this._send({ type: 'setProblem', problem, maxLevel, attempts });
    }

    requestNextHint(problem, attempts) {
        this._currentHintLevel = Math.min(this._currentHintLevel + 1, 6);
        const maxLevel = this.tracker.maxHintLevel(problem.id);
        this._send({ type: 'requestNextHint', level: this._currentHintLevel, maxLevel });
    }

    sendAnalysis(analysis, attempts) {
        if (!analysis) return;
        this._send({ type: 'analysisResponse', analysis, attempts });
    }

    _send(data) {
        if (this._panel) {
            this._panel.webview.postMessage(data);
        }
    }

    _getHtml() {
        // In dev: point to Vite dev server. In prod: serve dist/index.html
        const distPath = path.join(this.extensionUri.fsPath, 'webview', 'dist');
        const devMode = !fs.existsSync(distPath);

        if (devMode) {
            return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>LeetCode Tutor</title>
</head>
<body style="padding:0;margin:0;">
  <script type="module" src="http://localhost:5173/@vite/client"></script>
  <script type="module" src="http://localhost:5173/src/main.jsx"></script>
  <div id="root"></div>
</body>
</html>`;
        }

        const indexPath = path.join(distPath, 'index.html');
        let html = fs.readFileSync(indexPath, 'utf8');
        // Rewrite asset paths for VS Code webview
        const webview = this._panel.webview;
        const distUri = webview.asWebviewUri(
            vscode.Uri.joinPath(this.extensionUri, 'webview', 'dist')
        );
        html = html.replace(/(src|href)="\/assets\//g, `$1="${distUri}/assets/`);
        return html;
    }
}

module.exports = { WebviewProvider };