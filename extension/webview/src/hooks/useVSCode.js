// useVSCode hook
import { useEffect, useRef, useState } from 'react';

const vscode = typeof acquireVsCodeApi !== 'undefined' ? acquireVsCodeApi() : null;

export function useVSCode(onMessage) {
    const onMessageRef = useRef(onMessage);
    onMessageRef.current = onMessage;

    useEffect(() => {
        const handler = (event) => onMessageRef.current(event.data);
        window.addEventListener('message', handler);

        // Tell extension we're ready
        if (vscode) vscode.postMessage({ type: 'ready' });

        return () => window.removeEventListener('message', handler);
    }, []);

    const sendMessage = (data) => {
        if (vscode) vscode.postMessage(data);
        else console.log('[webview → extension]', data); // dev mode
    };

    return { sendMessage };
}