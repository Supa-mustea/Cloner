import { useState } from 'react';
import { FileNode } from '@shared/schema';
import { ChevronRight, ChevronDown, File, Folder, FolderOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FileExplorerProps {
  files: FileNode[];
  selectedFileId?: string;
  onFileSelect: (file: FileNode) => void;
}

export function FileExplorer({ files, selectedFileId, onFileSelect }: FileExplorerProps) {
  return (
    <div className="h-full flex flex-col bg-card border-r border-border">
      <div className="h-10 px-3 flex items-center border-b border-border bg-muted/30">
        <span className="text-sm font-semibold text-foreground">Explorer</span>
      </div>
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="py-2">
          {files.map((node) => (
            <FileTreeNode
              key={node.id}
              node={node}
              selectedFileId={selectedFileId}
              onFileSelect={onFileSelect}
              depth={0}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

interface FileTreeNodeProps {
  node: FileNode;
  selectedFileId?: string;
  onFileSelect: (file: FileNode) => void;
  depth: number;
}

function FileTreeNode({ node, selectedFileId, onFileSelect, depth }: FileTreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const isSelected = node.id === selectedFileId;
  const isFolder = node.type === 'folder';

  const handleClick = () => {
    if (isFolder) {
      setIsExpanded(!isExpanded);
    } else {
      onFileSelect(node);
    }
  };

  return (
    <div>
      <div
        className={cn(
          "flex items-center px-3 py-1.5 cursor-pointer transition-colors hover-elevate active-elevate-2",
          isSelected && "bg-primary text-primary-foreground",
          !isSelected && "text-foreground"
        )}
        style={{ paddingLeft: `${12 + depth * 20}px` }}
        onClick={handleClick}
        data-testid={isFolder ? `folder-${node.name}` : `file-${node.name}`}
      >
        <div className="flex items-center gap-2 flex-1 min-w-0 py-1">
          {isFolder ? (
            <>
              {isExpanded ? (
                <ChevronDown className="h-4 w-4 flex-shrink-0" data-testid={`icon-chevron-down-${node.name}`} />
              ) : (
                <ChevronRight className="h-4 w-4 flex-shrink-0" data-testid={`icon-chevron-right-${node.name}`} />
              )}
              {isExpanded ? (
                <FolderOpen className="h-4 w-4 flex-shrink-0 text-yellow-500" />
              ) : (
                <Folder className="h-4 w-4 flex-shrink-0 text-yellow-500" />
              )}
            </>
          ) : (
            <>
              <span className="w-4" />
              <File className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
            </>
          )}
          <span className="text-sm font-mono truncate">{node.name}</span>
        </div>
      </div>
      {isFolder && isExpanded && node.children && (
        <div>
          {node.children.map((child) => (
            <FileTreeNode
              key={child.id}
              node={child}
              selectedFileId={selectedFileId}
              onFileSelect={onFileSelect}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}