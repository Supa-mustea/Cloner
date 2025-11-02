
import { useEffect, useRef } from 'react';
import * as monaco from 'monaco-editor';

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
        getWorker(_: any, label: string) {
          const getWorkerModule = (moduleUrl: string, label: string) => {
            return new Worker(
              new URL(
                `/node_modules/monaco-editor/esm/vs/${moduleUrl}`,
                import.meta.url
              ),
              {
                name: label,
                type: 'module',
              }
            );
          };

          switch (label) {
            case 'json':
              return getWorkerModule('language/json/json.worker.js', label);
            case 'css':
            case 'scss':
            case 'less':
              return getWorkerModule('language/css/css.worker.js', label);
            case 'html':
            case 'handlebars':
            case 'razor':
              return getWorkerModule('language/html/html.worker.js', label);
            case 'typescript':
            case 'javascript':
              return getWorkerModule('language/typescript/ts.worker.js', label);
            default:
              return getWorkerModule('editor/editor.worker.js', label);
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
