import { useEffect, useRef } from 'react';
import * as monaco from 'monaco-editor';

// Configure Monaco environment to prevent web worker errors
// Moved this inside useEffect to ensure it runs in the browser environment
// self.MonacoEnvironment = {
//   getWorker(_: unknown, label: string) {
//     // Return a simple worker that runs in the main thread
//     return new Worker(
//       new URL('monaco-editor/esm/vs/editor/editor.worker.js', import.meta.url),
//       { type: 'module' }
//     );
//   }
// };

interface MonacoEditorProps {
  value: string;
  language?: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
}

export function MonacoEditor({ value, language = 'javascript', onChange, readOnly = false }: MonacoEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const monacoEditorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);

  useEffect(() => {
    // Configure Monaco environment for web workers
    if (typeof window !== 'undefined') {
      (window as any).MonacoEnvironment = {
        getWorkerUrl(_: any, label: string) {
          const base = '/node_modules/monaco-editor/esm/vs';
          
          switch (label) {
            case 'json':
              return `${base}/language/json/json.worker.js`;
            case 'css':
            case 'scss':
            case 'less':
              return `${base}/language/css/css.worker.js`;
            case 'html':
            case 'handlebars':
            case 'razor':
              return `${base}/language/html/html.worker.js`;
            case 'typescript':
            case 'javascript':
              return `${base}/language/typescript/ts.worker.js`;
            default:
              return `${base}/editor/editor.worker.js`;
          }
        },
      };
    }
  }, []);

  useEffect(() => {
    if (!editorRef.current) return;

    // Create Monaco editor
    const editor = monaco.editor.create(editorRef.current, {
      value,
      language,
      theme: 'vs-dark',
      fontSize: 14,
      fontFamily: 'JetBrains Mono, Monaco, Menlo, Consolas, monospace',
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      automaticLayout: true,
      readOnly,
      lineNumbers: 'on',
      renderWhitespace: 'selection',
      bracketPairColorization: { enabled: true },
      padding: { top: 12, bottom: 12 },
    });

    monacoEditorRef.current = editor;

    // Listen to content changes
    if (onChange && !readOnly) {
      editor.onDidChangeModelContent(() => {
        const newValue = editor.getValue();
        onChange(newValue);
      });
    }

    return () => {
      editor.dispose();
    };
  }, []);

  // Update value when it changes externally
  useEffect(() => {
    if (monacoEditorRef.current && monacoEditorRef.current.getValue() !== value) {
      monacoEditorRef.current.setValue(value);
    }
  }, [value]);

  // Update language when it changes
  useEffect(() => {
    if (monacoEditorRef.current) {
      const model = monacoEditorRef.current.getModel();
      if (model) {
        monaco.editor.setModelLanguage(model, language);
      }
    }
  }, [language]);

  return <div ref={editorRef} className="w-full h-full touch-none" data-testid="monaco-editor" />;
}