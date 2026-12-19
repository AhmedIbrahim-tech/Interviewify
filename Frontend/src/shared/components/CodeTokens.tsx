/** Lightweight lexical highlighting; JSX keeps untrusted code escaped. */
export function CodeTokens({ text }: { text: string }) {
    const tokens = text.split(/(\/\/[^\n]*|--[^\n]*|\/\*[\s\S]*?\*\/|@?"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:using|class|struct|interface|public|private|sealed|var|int|long|string|object|bool|new|return|if|else|for|foreach|await|async|Task|void|const|let|function|SELECT|FROM|WHERE|JOIN|LEFT|INNER|ON|GROUP|BY|ORDER|COUNT|CREATE|INDEX|INCLUDE|true|false|null)\b|\b\d+(?:\.\d+)?\b)/g);
    return tokens.map((token, index) => {
        const kind = /^(?:\/\/|--|\/\*)/.test(token) ? 'comment'
            : /^@?["']/.test(token) ? 'string'
            : /^\d/.test(token) ? 'number'
            : index % 2 === 1 ? 'keyword' : undefined;
        return kind ? <span key={index} className={`code-token--${kind}`}>{token}</span> : token;
    });
}
