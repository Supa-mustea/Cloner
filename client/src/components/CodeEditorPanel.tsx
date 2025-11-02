import { FileNode, VersionSnapshot } from '@shared/schema';
import { MonacoEditor } from './MonacoEditor';
import { File, History, Code2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HistoryDropdown } from './HistoryDropdown';

interface CodeEditorPanelProps {
  currentFile?: FileNode;
  onCodeChange: (fileId: string, content: string) => void;
  versionHistory: VersionSnapshot[];
  onRevertVersion: (snapshot: VersionSnapshot) => void;
}

export function CodeEditorPanel({ 
  currentFile, 
  onCodeChange, 
  versionHistory,
  onRevertVersion 
}: CodeEditorPanelProps) {
  const fileVersions = currentFile 
    ? versionHistory.filter(v => v.fileId === currentFile.id)
    : [];

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="h-10 px-3 flex items-center justify-between border-b border-border bg-muted/30">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {currentFile ? (
            <>
              <File className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <span className="text-sm font-mono truncate" data-testid="text-current-filename">
                {currentFile.name}
              </span>
              {currentFile.language && (
                <span className="text-xs text-muted-foreground px-2 py-0.5 bg-muted rounded">
                  {currentFile.language}
                </span>
              )}
            </>
          ) : (
            <>
              <Code2 className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">No file selected</span>
            </>
          )}
        </div>
        {currentFile && (
          <HistoryDropdown
            versions={fileVersions}
            onRevert={onRevertVersion}
          />
        )}
      </div>
      <div className="flex-1 overflow-hidden">
        {currentFile ? (
          <MonacoEditor
            value={currentFile.content || ''}
            language={currentFile.language || 'plaintext'}
            onChange={(content) => onCodeChange(currentFile.id, content)}
          />
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <Code2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-sm">Select a file to start editing</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
