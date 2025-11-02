import { useEffect, useRef } from 'react';
import * as monaco from 'monaco-editor';

// Configure Monaco Editor environment for web workers
if (typeof window !== 'undefined') {
  (window as any).MonacoEnvironment = {
    getWorker(_: string, label: string) {
      const getWorkerModule = (moduleUrl: string, label: string) => {
        return new Worker(
          new URL(
            `monaco-editor/esm/vs/${moduleUrl}`,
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
          return getWorkerModule('language/json/json.worker', label);
        case 'css':
        case 'scss':
        case 'less':
          return getWorkerModule('language/css/css.worker', label);
        case 'html':
        case 'handlebars':
        case 'razor':
          return getWorkerModule('language/html/html.worker', label);
        case 'typescript':
        case 'javascript':
          return getWorkerModule('language/typescript/ts.worker', label);
        default:
          return getWorkerModule('editor/editor.worker', label);
      }
    },
  };
}

interface MonacoEditorProps {
  value: string;
  language?: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
}

export function MonacoEditor({ value, language = 'javascript', onChange, readOnly = false }: MonacoEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const monacoEditorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);

  // The useEffect hook for Monaco environment configuration is removed as it's now configured globally above.
  // The original code had a separate useEffect for this, but it's more appropriate to configure it once globally.
  // The logic to return null for workers was a workaround for a different issue and is replaced by proper worker configuration.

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