import React from 'react';
import Editor, { OnChange, OnMount } from '@monaco-editor/react';

interface MonacoEditorProps {
  language: string;
  value: string;
  onChange: OnChange;
  onLineSelect: (lineNumber: number) => void;
  readOnly?: boolean;
}

const MonacoEditor: React.FC<MonacoEditorProps> = ({ language, value, onChange, onLineSelect, readOnly = false }) => {
  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editor.onMouseDown((e) => {
      if (readOnly) return;
      const position = e.target.position;
      if (position) {
        onLineSelect(position.lineNumber);
      }
    });
  };

  return (
    <Editor
      height="100%"
      language={language}
      value={value}
      onChange={onChange}
      onMount={handleEditorDidMount}
      theme="vs-dark"
      options={{
        minimap: { enabled: false },
        fontSize: 14,
        wordWrap: 'on',
        scrollBeyondLastLine: false,
        automaticLayout: true,
        readOnly: readOnly,
      }}
    />
  );
};

export default MonacoEditor;