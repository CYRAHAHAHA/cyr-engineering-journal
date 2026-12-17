import { useEffect, useRef, useState } from 'react';
import highlight from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import plaintext from 'highlight.js/lib/languages/plaintext';
import python from 'highlight.js/lib/languages/python';
import sql from 'highlight.js/lib/languages/sql';
import typescript from 'highlight.js/lib/languages/typescript';
import yaml from 'highlight.js/lib/languages/yaml';
import 'highlight.js/styles/github.css';

for (const [name, grammar] of Object.entries({ bash, javascript, json, plaintext, python, sql, typescript, yaml })) {
  highlight.registerLanguage(name, grammar);
}

export function CodeBlock({ source, language }: { source: string; language?: string }) {
  const [copyStatus, setCopyStatus] = useState('');
  const timeout = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timeout.current), []);
  const grammar = language && highlight.getLanguage(language) ? language : 'plaintext';
  // The highlighter escapes the input before adding its own span markup.
  const { value } = highlight.highlight(source, { language: grammar, ignoreIllegals: true });

  async function copy() {
    try {
      await navigator.clipboard.writeText(source);
      setCopyStatus('Copied');
    } catch {
      setCopyStatus('Copy failed');
    }
    window.clearTimeout(timeout.current);
    timeout.current = window.setTimeout(() => setCopyStatus(''), 1800);
  }

  return <div className="educational-code">
    <div className="educational-code-bar">
      <span>{language ?? 'Code'}</span>
      <button type="button" onClick={copy}>Copy</button>
      <span role="status" className="sr-only">{copyStatus}</span>
      {copyStatus && <span aria-hidden="true" className="educational-code-feedback">{copyStatus}</span>}
    </div>
    <pre tabIndex={0} aria-label={language ? language + ' code' : 'Code'}><code className="hljs" dangerouslySetInnerHTML={{ __html: value }} /></pre>
  </div>;
}
