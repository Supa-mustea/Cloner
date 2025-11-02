import React, { useState } from 'react';
import { TreeNode } from '../types';

const FolderIcon = ({ isOpen }: { isOpen: boolean }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    {isOpen ? (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" />
    ) : (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
    )}
  </svg>
);

const FileIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
  </svg>
);

interface TreeNodeProps {
  node: TreeNode;
  onSelectFile: (fileId: string) => void;
  selectedFileId: string | null;
  depth: number;
}

const TreeNodeComponent: React.FC<TreeNodeProps> = ({ node, onSelectFile, selectedFileId, depth }) => {
  const [isOpen, setIsOpen] = useState(true);

  const handleToggle = () => {
    if (node.type === 'folder') {
      setIsOpen(!isOpen);
    }
  };

  const handleSelect = () => {
    if (node.type === 'file') {
      onSelectFile(node.id);
    } else {
      handleToggle();
    }
  };

  const isSelected = node.type === 'file' && selectedFileId === node.id;
  const indentStyle = { paddingLeft: `${depth * 20}px` };

  if (node.type === 'folder') {
    return (
      <li className="my-1">
        <div onClick={handleToggle} style={indentStyle} className="flex items-center cursor-pointer p-1 rounded hover:bg-gray-700 transition-colors duration-150">
          <FolderIcon isOpen={isOpen} />
          <span className="ml-2 select-none">{node.name}</span>
        </div>
        {isOpen && (
          <ul>
            {node.children.map(child => (
              <TreeNodeComponent
                key={child.id}
                node={child}
                onSelectFile={onSelectFile}
                selectedFileId={selectedFileId}
                depth={depth + 1}
              />
            ))}
          </ul>
        )}
      </li>
    );
  }

  return (
    <li className="my-1">
      <div
        onClick={handleSelect}
        style={indentStyle}
        className={`flex items-center p-1 rounded cursor-pointer ${isSelected ? 'bg-blue-600' : 'hover:bg-gray-700'} transition-colors duration-150`}
      >
        <FileIcon />
        <span className="ml-2 select-none">{node.name}</span>
      </div>
    </li>
  );
};

interface FileExplorerProps {
  nodes: TreeNode[];
  onSelectFile: (fileId: string) => void;
  selectedFileId: string | null;
}

const FileExplorer: React.FC<FileExplorerProps> = ({ nodes, onSelectFile, selectedFileId }) => {
  return (
    <div className="flex flex-col h-full bg-gray-800 text-white font-sans text-sm">
      <header className="flex items-center p-2 bg-gray-900 border-b border-gray-700">
        <h2 className="font-bold text-base">File Explorer</h2>
      </header>
      <div className="flex-grow p-1 overflow-y-auto">
        <ul>
          {nodes.map(node => (
            <TreeNodeComponent
              key={node.id}
              node={node}
              onSelectFile={onSelectFile}
              selectedFileId={selectedFileId}
              depth={0}
            />
          ))}
        </ul>
      </div>
    </div>
  );
};

export default FileExplorer;
