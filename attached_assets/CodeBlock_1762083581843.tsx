import React, { useState, useEffect, useRef, useMemo } from 'react';
import MonacoEditor from './MonacoEditor';

interface HistoryEntry {
  timestamp: string;
  content: string;
}

interface CodeBlockProps {
  fileName: string;
  code: string;
  onCodeChange: (value: string) => void;
  onLineSelect: (lineNumber: number) => void;
  history: HistoryEntry[];
}

const getLanguageFromFileName = (fileName: string): string => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
        case 'js':
        case 'jsx':
            return 'javascript';
        case 'ts':
        case 'tsx':
            return 'typescript';
        case 'css':
        case 'scss':
        case 'less':
            return 'css';
        case 'html':
            return 'html';
        case 'json':
            return 'json';
        // ... other languages
        default:
            return 'plaintext';
    }
};

const CodeBlock: React.FC<CodeBlockProps> = ({ fileName, code, onCodeChange, onLineSelect, history }) => {
  const language = getLanguageFromFileName(fileName);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [previewedVersion, setPreviewedVersion] = useState<HistoryEntry | null>(null);
  const historyRef = useRef<HTMLDivElement>(null);

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      onCodeChange(value);
    }
  };

  const currentVersionTimestamp = useMemo(() => {
    if (!history) return null;
    const current = history.find(h => h.content === code);
    return current ? current.timestamp : null;
  }, [history, code]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (historyRef.current && !historyRef.current.contains(event.target as Node)) {
            setIsHistoryOpen(false);
        }
    };
    if (isHistoryOpen) {
        document.addEventListener('mousedown', handleClickOutside);
    } else {
        setPreviewedVersion(null);
    }
    return () => {
        document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isHistoryOpen]);

  return (
    <div className="flex flex-col h-full bg-gray-800">
      <header className="flex items-center p-2 bg-gray-900 border-b border-gray-700">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
        <span className="font-mono text-sm">{fileName}</span>
        <div className="relative ml-auto" ref={historyRef}>
            <button
                onClick={() => setIsHistoryOpen(prev => !prev)}
                disabled={!history || history.length === 0}
                className="px-3 py-1 text-sm bg-gray-700 rounded hover:bg-gray-600 transition disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed"
            >
                History
            </button>
            {isHistoryOpen && (
                <div className="absolute right-0 mt-2 w-[52rem] max-w-[90vw] bg-gray-900/95 backdrop-blur-sm border border-gray-700 rounded-md shadow-lg z-10 flex max-h-[32rem]">
                    {/* Left Panel: List of versions */}
                    <div className="w-1/3 border-r border-gray-700 overflow-y-auto">
                        <div className="p-2 text-sm font-bold border-b border-gray-700 sticky top-0 bg-gray-900">Versions</div>
                        <ul className="divide-y divide-gray-700">
                            {history && history.length > 0 ? (
                            history.map((version, index) => (
                                <li key={index} 
                                    className="p-2 flex justify-between items-center hover:bg-gray-800 cursor-pointer"
                                    onMouseEnter={() => setPreviewedVersion(version)}
                                >
                                <div>
                                    <span className="text-xs text-gray-400">
                                        {new Date(version.timestamp).toLocaleString()}
                                    </span>
                                    {version.timestamp === currentVersionTimestamp && (
                                        <span className="ml-2 text-xs bg-green-600 text-white px-2 py-0.5 rounded-full">Current</span>
                                    )}
                                </div>
                                <button
                                    onClick={() => {
                                        onCodeChange(version.content);
                                        setIsHistoryOpen(false);
                                    }}
                                    className="px-3 py-1 text-sm bg-blue-600 rounded hover:bg-blue-700 transition flex-shrink-0"
                                >
                                    Revert
                                </button>
                                </li>
                            ))
                            ) : (
                            <li className="p-3 text-center text-sm text-gray-500">No history available.</li>
                            )}
                        </ul>
                    </div>

                    {/* Right Panel: Preview */}
                    <div className="w-2/3 flex flex-col">
                        <div className="p-2 text-sm font-bold border-b border-gray-700 sticky top-0 bg-gray-900">Preview</div>
                        <div className="flex-grow h-full">
                            {previewedVersion ? (
                                <MonacoEditor
                                    language={language}
                                    value={previewedVersion.content}
                                    onChange={() => {}} 
                                    onLineSelect={() => {}}
                                    readOnly={true}
                                />
                            ) : (
                                <div className="flex items-center justify-center h-full text-gray-500 p-4 text-center">
                                    Hover over a version to preview its content.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
      </header>
      <div className="flex-grow">
        <MonacoEditor
          language={language}
          value={code}
          onChange={handleEditorChange}
          onLineSelect={onLineSelect}
        />
      </div>
    </div>
  );
};

export default CodeBlock;