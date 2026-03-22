// API Client module
const https = require('https');
const http = require('http');

class ApiClient {
    constructor(baseUrl) {
        this.baseUrl = baseUrl.replace(/\/$/, '');
    }

    async _post(path, body) {
        const url = `${this.baseUrl}${path}`;
        const data = JSON.stringify(body);
        const isHttps = url.startsWith('https');
        const lib = isHttps ? https : http;
        const urlObj = new URL(url);

        return new Promise((resolve, reject) => {
            const options = {
                hostname: urlObj.hostname,
                port: urlObj.port || (isHttps ? 443 : 80),
                path: urlObj.pathname + urlObj.search,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(data),
                },
            };

            const req = lib.request(options, (res) => {
                let raw = '';
                res.on('data', (chunk) => (raw += chunk));
                res.on('end', () => {
                    try { resolve(JSON.parse(raw)); }
                    catch (e) { reject(new Error('Invalid JSON response')); }
                });
            });

            req.on('error', reject);
            req.write(data);
            req.end();
        });
    }

    async _get(path) {
        const url = `${this.baseUrl}${path}`;
        const isHttps = url.startsWith('https');
        const lib = isHttps ? https : http;
        const urlObj = new URL(url);

        return new Promise((resolve, reject) => {
            lib.get({ hostname: urlObj.hostname, port: urlObj.port || (isHttps ? 443 : 80), path: urlObj.pathname }, (res) => {
                let raw = '';
                res.on('data', (c) => (raw += c));
                res.on('end', () => { try { resolve(JSON.parse(raw)); } catch (e) { reject(e); } });
            }).on('error', reject);
        });
    }

    detectProblem(comment) {
        return this._post('/problems/detect', { comment });
    }

    getHint(problemId, level, userCode, attemptCount) {
        return this._post('/hints/get', {
            problem_id: problemId,
            level,
            user_code: userCode || '',
            attempt_count: attemptCount,
        });
    }

    analyzeCode(problemId, code, language = 'python') {
        return this._post('/analysis/analyze', {
            problem_id: problemId,
            code,
            language,
        });
    }
}

module.exports = { ApiClient };