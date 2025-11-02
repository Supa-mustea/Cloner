import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import FileExplorer from './components/FileExplorer';
import CodeBlock from './components/CodeBlock';
import Loader from './components/Loader';
import { cloneWebsite } from './services/geminiService';
import { TreeNode, FileNode, FolderNode, RawTreeNode, Project, ProjectMetadata, HistoryEntry } from './types';
import { formatCode } from './services/formatService';
import { v4 as uuidv4 } from 'uuid';

// --- Local Storage Service ---

const PROJECTS_STORAGE_KEY = 'ai-cloner-projects';
const MAX_HISTORY_ENTRIES = 10;

function getProjects(): Record<string, Project> {
    try {
        const projectsJson = localStorage.getItem(PROJECTS_STORAGE_KEY);
        return projectsJson ? JSON.parse(projectsJson) : {};
    } catch (e) {
        console.error("Failed to parse projects from localStorage", e);
        return {};
    }
}

function saveAllProjects(projects: Record<string, Project>): void {
    try {
        localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
    } catch (e) {
        console.error("Failed to save projects to localStorage", e);
    }
}

function listProjects(): ProjectMetadata[] {
    const projects = getProjects();
    return Object.values(projects).map(({ name, url }) => ({ name, url }));
}

function saveProject(project: Project): void {
    const projects = getProjects();
    projects[project.name] = project;
    saveAllProjects(projects);
}

function loadProject(name: string): Project | null {
    const projects = getProjects();
    return projects[name] || null;
}

function deleteProject(name: string): void {
    const projects = getProjects();
    delete projects[name];
    saveAllProjects(projects);
}


// --- App Component ---

// Utility to add unique IDs to the file tree using UUIDs for persistence
const addIdsToTree = (nodes: RawTreeNode[]): TreeNode[] => {
    return nodes.map(node => {
        const newNode = { ...node, id: uuidv4() } as TreeNode;
        if (newNode.type === 'folder' && 'children' in newNode) {
            newNode.children = addIdsToTree(newNode.children);
        }
        return newNode;
    });
};

// Utility to recursively format code in the file tree
const formatTreeRecursively = async (nodes: TreeNode[]): Promise<TreeNode[]> => {
    return Promise.all(
        nodes.map(async (node) => {
            if (node.type === 'file') {
                return {
                    ...node,
                    content: await formatCode(node.content, node.name),
                };
            }
            if (node.type === 'folder') {
                return {
                    ...node,
                    children: await formatTreeRecursively(node.children),
                };
            }
            return node;
        })
    );
};

// Utility to find the best initial file to select in the editor
const findInitialFileToSelect = (nodes: TreeNode[]): FileNode | null => {
    const findFileRecursive = (nodes: TreeNode[], predicate: (file: FileNode) => boolean): FileNode | null => {
        for (const node of nodes) {
            if (node.type === 'file' && predicate(node)) {
                return node;
            }
            if (node.type === 'folder') {
                const found = findFileRecursive(node.children, predicate);
                if (found) return found;
            }
        }
        return null;
    };
    
    // Priority 1: index.html
    const indexHtml = findFileRecursive(nodes, (file) => file.name.toLowerCase() === 'index.html');
    if (indexHtml) return indexHtml;

    // Priority 2: first file found
    return findFileRecursive(nodes, () => true);
};

// Utility to find a file node by its ID in the tree
const findFileById = (nodes: TreeNode[], id: string): FileNode | null => {
    for (const node of nodes) {
        if (node.type === 'file' && node.id === id) {
            return node;
        }
        if (node.type === 'folder') {
            const found = findFileById(node.children, id);
            if (found) {
                return found;
            }
        }
    }
    return null;
};

// Utility to update a file's content in the tree immutably
const updateFileContent = (nodes: TreeNode[], id: string, newContent: string): TreeNode[] => {
    return nodes.map(node => {
        if (node.type === 'file' && node.id === id) {
            return { ...node, content: newContent };
        }
        if (node.type === 'folder') {
            return { ...node, children: updateFileContent(node.children, id, newContent) };
        }
        return node;
    });
};

function App() {
  const [url, setUrl] = useState('https://tailwindcss.com/docs/installation');
  const [prompt, setPrompt] = useState('Clone this documentation page. Keep the design simple and clean.');
  const [fileTree, setFileTree] = useState<TreeNode[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // New state for local storage feature
  const [isProjectsModalOpen, setIsProjectsModalOpen] = useState(false);
  const [savedProjects, setSavedProjects] = useState<ProjectMetadata[]>([]);
  const [newProjectName, setNewProjectName] = useState('');
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const selectedFile = selectedFileId ? findFileById(fileTree, selectedFileId) : null;

  useEffect(() => {
    // This effect builds the full HTML document for the preview iframe,
    // including dynamically injecting CSS and JS assets.
    const findFile = (nodes: TreeNode[], predicate: (node: FileNode) => boolean): FileNode | null => {
        for (const node of nodes) {
            if (node.type === 'file' && predicate(node)) {
                return node;
            }
            if (node.type === 'folder') {
                const found = findFile(node.children, predicate);
                if (found) return found;
            }
        }
        return null;
    };
    
    const htmlFile = findFile(fileTree, (node) => node.name === 'index.html') || findFile(fileTree, (node) => node.name.endsWith('.html'));

    if (htmlFile) {
        const assets: { css: string[], js: string[] } = { css: [], js: [] };
        
        const findAssets = (nodes: TreeNode[]) => {
            for (const node of nodes) {
                if (node.type === 'file') {
                    if (node.name.endsWith('.css')) assets.css.push(node.content);
                    else if (node.name.endsWith('.js')) assets.js.push(node.content);
                } else if (node.type === 'folder') {
                    findAssets(node.children);
                }
            }
        };

        findAssets(fileTree);
        
        let finalHtml = htmlFile.content;
        
        // Inject styles into the head
        const cssContent = assets.css.map(content => `<style>${content}</style>`).join('\n');
        if (finalHtml.includes('</head>')) {
            finalHtml = finalHtml.replace('</head>', `${cssContent}\n</head>`);
        } else {
            finalHtml = `${cssContent}\n${finalHtml}`;
        }
        
        // Inject scripts before the closing body tag
        const jsContent = assets.js.map(content => `<script>${content}</script>`).join('\n');
        if (finalHtml.includes('</body>')) {
            finalHtml = finalHtml.replace('</body>', `${jsContent}\n</body>`);
        } else {
            finalHtml = `${finalHtml}\n${jsContent}`;
        }
        
        setPreviewDoc(finalHtml);
    } else {
        setPreviewDoc(null);
    }
  }, [fileTree]);

  // Load saved projects on initial render
  useEffect(() => {
    setSavedProjects(listProjects());
  }, []);

  // Suggest a project name based on the URL
  useEffect(() => {
    try {
        if (url) {
            const hostname = new URL(url).hostname.replace(/^www\./, '');
            setNewProjectName(hostname);
        }
    } catch (e) {
        setNewProjectName(url);
    }
  }, [url]);

  const handleClone = async () => {
    if (!url) {
      setError('Please enter a URL to clone.');
      return;
    }
    setIsLoading(true);
    setLoadingMessage('Generating file structure...');
    setError(null);
    setFileTree([]);
    setSelectedFileId(null);
    setHistory([]); // Clear history for new clone
    try {
      const rawTree = await cloneWebsite(url, prompt);
      
      setLoadingMessage('Formatting code...');

      const treeWithIds = addIdsToTree(rawTree);
      const formattedTree = await formatTreeRecursively(treeWithIds);

      setFileTree(formattedTree);
      
      const fileToSelect = findInitialFileToSelect(formattedTree);
      if (fileToSelect) {
        setSelectedFileId(fileToSelect.id);
      }

    } catch (e: any) {
      setError(e.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  const handleCodeChange = (newCode: string) => {
    if (selectedFileId) {
      setFileTree(prevTree => updateFileContent(prevTree, selectedFileId, newCode));
    }
  };

  const handleLineSelect = (lineNumber: number) => {
    console.log(`Line ${lineNumber} selected in the editor.`);
  };

  const handleOpenProjectsModal = () => {
    setSavedProjects(listProjects());
    setIsProjectsModalOpen(true);
  };

  const handleSaveProject = () => {
    const trimmedName = newProjectName.trim();
    if (!trimmedName) {
        alert("Please enter a project name.");
        return;
    }
    if (fileTree.length === 0) {
        alert("Cannot save an empty project. Please clone a website first.");
        return;
    }

    const existingProject = loadProject(trimmedName);
    if (existingProject && !window.confirm(`A project named "${trimmedName}" already exists. Do you want to overwrite it?`)) {
        return;
    }

    const currentHistory = existingProject?.history || [];
    const newHistoryEntry: HistoryEntry = {
        timestamp: new Date().toISOString(),
        fileTree: fileTree,
    };

    const updatedHistory = [newHistoryEntry, ...currentHistory].slice(0, MAX_HISTORY_ENTRIES);

    const projectToSave: Project = {
        name: trimmedName,
        url,
        prompt,
        fileTree,
        history: updatedHistory,
    };
    saveProject(projectToSave);
    setHistory(updatedHistory);
    setSavedProjects(listProjects());
    alert(`Project "${projectToSave.name}" saved!`);
    setIsProjectsModalOpen(false);
  };

  const handleLoadProject = (name: string) => {
    const project = loadProject(name);
    if (project) {
        setUrl(project.url);
        setPrompt(project.prompt);
        setFileTree(project.fileTree);
        setHistory(project.history || []);
        setSelectedFileId(null);
        
        const fileToSelect = findInitialFileToSelect(project.fileTree);
        if (fileToSelect) {
            setSelectedFileId(fileToSelect.id);
        }
        
        setIsProjectsModalOpen(false);
    } else {
        alert(`Could not load project "${name}". It may have been deleted.`);
        setSavedProjects(listProjects());
    }
  };

  const handleDeleteProject = (name: string) => {
    if (window.confirm(`Are you sure you want to delete the project "${name}"? This cannot be undone.`)) {
        deleteProject(name);
        setSavedProjects(listProjects());
    }
  };

  const selectedFileHistory = useMemo(() => {
    if (!selectedFileId || !history) return [];
    
    return history.map(entry => {
        const file = findFileById(entry.fileTree, selectedFileId);
        return file ? { timestamp: entry.timestamp, content: file.content } : null;
    }).filter((item): item is { timestamp: string; content: string } => item !== null);
  }, [selectedFileId, history]);


  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white font-sans">
      {isLoading && <Loader message={loadingMessage} />}

      {isProjectsModalOpen && (
        <div className="absolute inset-0 bg-black/60 z-20 flex items-center justify-center" onClick={() => setIsProjectsModalOpen(false)}>
          <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl p-6 m-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Manage Projects</h2>
                <button onClick={() => setIsProjectsModalOpen(false)} className="text-gray-400 hover:text-white text-2xl font-bold">&times;</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <h3 className="text-lg font-semibold mb-3 border-b border-gray-700 pb-2">Save Current Clone</h3>
                    <div className="space-y-3">
                        <label htmlFor="projectName" className="text-sm font-medium text-gray-300">Project Name</label>
                        <input
                            id="projectName"
                            type="text"
                            placeholder="Enter project name"
                            value={newProjectName}
                            onChange={(e) => setNewProjectName(e.target.value)}
                            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button 
                            onClick={handleSaveProject} 
                            disabled={fileTree.length === 0}
                            className="w-full px-4 py-2 bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition"
                        >
                            {listProjects().some(p => p.name === newProjectName.trim()) ? 'Overwrite Project' : 'Save Project'}
                        </button>
                    </div>
                </div>
                <div>
                    <h3 className="text-lg font-semibold mb-3 border-b border-gray-700 pb-2">Load Existing</h3>
                    <div className="max-h-64 overflow-y-auto pr-2">
                        {savedProjects.length > 0 ? (
                            <ul className="space-y-2">
                                {savedProjects.map(p => (
                                    <li key={p.name} className="flex items-center justify-between bg-gray-700 p-2 rounded-md hover:bg-gray-600/50">
                                        <div>
                                            <p className="font-semibold">{p.name}</p>
                                            <p className="text-xs text-gray-400 truncate max-w-xs">{p.url}</p>
                                        </div>
                                        <div className="flex items-center space-x-2 flex-shrink-0">
                                            <button onClick={() => handleLoadProject(p.name)} className="px-3 py-1 text-sm bg-green-600 rounded hover:bg-green-700 transition">Load</button>
                                            <button onClick={() => handleDeleteProject(p.name)} className="px-3 py-1 text-sm bg-red-600 rounded hover:bg-red-700 transition">Delete</button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-gray-500 text-center py-4">No saved projects found.</p>
                        )}
                    </div>
                </div>
            </div>
          </div>
        </div>
      )}

      <header className="flex items-center p-2 border-b border-gray-700 space-x-4">
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Enter URL to clone"
          className="flex-grow p-2 bg-gray-800 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your changes"
          className="flex-grow p-2 bg-gray-800 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={handleClone}
          disabled={isLoading}
          className="px-6 py-2 bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition"
        >
          {isLoading ? 'Cloning...' : 'Clone'}
        </button>
        <button
          onClick={handleOpenProjectsModal}
          className="px-6 py-2 bg-gray-600 rounded-md hover:bg-gray-700 transition"
        >
          Projects
        </button>
      </header>

      {error && (
        <div className="p-4 bg-red-800 text-center text-white">
            Error: {error} <button onClick={() => setError(null)} className="ml-4 font-bold">X</button>
        </div>
      )}

      <main className="flex flex-grow overflow-hidden">
        <div className="w-1/5 min-w-[250px] border-r border-gray-700">
          <FileExplorer nodes={fileTree} onSelectFile={setSelectedFileId} selectedFileId={selectedFileId} />
        </div>
        <div className="w-2/5">
            {selectedFile ? (
                <CodeBlock 
                    key={selectedFile.id}
                    fileName={selectedFile.name} 
                    code={selectedFile.content} 
                    onCodeChange={handleCodeChange}
                    onLineSelect={handleLineSelect}
                    history={selectedFileHistory}
                />
            ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                    Select a file to view its content
                </div>
            )}
        </div>
        <div className="w-2/5 flex flex-col">
            <header className="p-2 bg-gray-900 border-b border-l border-gray-700 text-sm font-bold">Live Preview</header>
            <div className="flex-grow border-l border-gray-700">
            {previewDoc ? (
                <iframe
                    ref={iframeRef}
                    srcDoc={previewDoc}
                    title="Website Preview"
                    className="w-full h-full bg-white"
                    sandbox="allow-scripts allow-same-origin"
                />
            ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                    Generate a project to see the preview
                </div>
            )}
            </div>
        </div>
      </main>
    </div>
  );
}

export default App;
