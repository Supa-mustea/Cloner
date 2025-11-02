export interface BaseNode {
    id: string;
    name: string;
    isCreating?: boolean;
}

export interface FileNode extends BaseNode {
    type: 'file';
    content: string;
}

export interface FolderNode extends BaseNode {
    type: 'folder';
    children: TreeNode[];
}

export type TreeNode = FileNode | FolderNode;

// Types for the raw data from the API, before we add our internal 'id'
export type RawFileNode = Omit<FileNode, 'id'>;
export type RawFolderNode = Omit<FolderNode, 'id'>;
export type RawTreeNode = RawFileNode | RawFolderNode;

// Types for Local Storage
export interface HistoryEntry {
    timestamp: string; // ISO string
    fileTree: TreeNode[];
}

export interface Project {
    name: string;
    url: string;
    prompt: string;
    fileTree: TreeNode[];
    history?: HistoryEntry[];
}

export interface ProjectMetadata {
    name: string;
    url: string;
}
