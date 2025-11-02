import { useState, useEffect, useCallback } from 'react';
import { FileNode, Project, VersionSnapshot } from '@shared/schema';
import { FileExplorer } from '@/components/FileExplorer';
import { CodeEditorPanel } from '@/components/CodeEditorPanel';
import { PreviewPanel } from '@/components/PreviewPanel';
import { Header } from '@/components/Header';
import { ProjectsModal } from '@/components/ProjectsModal';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import JSZip from 'jszip';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useIsMobile } from '@/hooks/use-mobile';

export default function IDE() {
  const [url, setUrl] = useState('');
  const [prompt, setPrompt] = useState('');
  const [framework, setFramework] = useState<'nodejs' | 'python' | 'go'>('nodejs');
  const [files, setFiles] = useState<FileNode[]>([]);
  const [currentFileId, setCurrentFileId] = useState<string | undefined>();
  const [versionHistory, setVersionHistory] = useState<VersionSnapshot[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isProjectsModalOpen, setIsProjectsModalOpen] = useState(false);
  const [isCloning, setIsCloning] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const { toast } = useToast();
  const isMobile = useIsMobile();

  // State for backend generation dialog
  const [selectedFramework, setSelectedFramework] = useState<'nodejs' | 'python' | 'go' | undefined>(undefined);
  const [backendPrompt, setBackendPrompt] = useState('');
  const [showBackendDialog, setShowBackendDialog] = useState(false);

  // Load projects from backend on mount
  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const response = await apiRequest('GET', '/api/projects');
      const data = await response.json();
      setProjects(data);
    } catch (error) {
      console.error('Failed to load projects:', error);
    }
  };

  const currentFile = files.length > 0 && currentFileId
    ? findFileById(files, currentFileId)
    : undefined;

  const handleFileSelect = (file: FileNode) => {
    setCurrentFileId(file.id);
  };

  const handleCodeChange = useCallback((fileId: string, content: string) => {
    setFiles((prevFiles) => {
      const updated = updateFileContent(prevFiles, fileId, content);

      // Add to version history using the updated files
      const file = findFileById(updated, fileId);
      if (file) {
        setVersionHistory((prev) => {
          const fileVersions = prev.filter(v => v.fileId === fileId);
          const otherVersions = prev.filter(v => v.fileId !== fileId);

          const newVersion: VersionSnapshot = {
            id: `${fileId}-${Date.now()}`,
            timestamp: Date.now(),
            fileId,
            fileName: file.name,
            content,
          };

          // Keep only last 10 versions per file
          const updatedFileVersions = [newVersion, ...fileVersions].slice(0, 10);
          return [...updatedFileVersions, ...otherVersions];
        });
      }

      return updated;
    });
  }, []);

  const handleRevertVersion = (snapshot: VersionSnapshot) => {
    setFiles((prevFiles) => updateFileContent(prevFiles, snapshot.fileId, snapshot.content));
    toast({
      title: 'Version restored',
      description: `Reverted to version from ${new Date(snapshot.timestamp).toLocaleString()}`,
    });
  };

  const handleClone = async () => {
    if (!url) return;

    setIsCloning(true);
    setLoadingMessage('Cloning website with AI...');

    try {
      const response = await apiRequest('POST', '/api/clone', { url, prompt });
      const data = await response.json();
      setFiles(data.files);

      // Select the first HTML file
      const htmlFile = findFileByExtension(data.files, '.html');
      if (htmlFile) {
        setCurrentFileId(htmlFile.id);
      }

      toast({
        title: 'Success!',
        description: 'Website cloned successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to clone website',
        variant: 'destructive',
      });
    } finally {
      setIsCloning(false);
      setLoadingMessage('');
    }
  };

  const handleGenerateBackend = async () => {
    if (!selectedFramework) {
      toast({
        title: "No framework selected",
        description: "Please select a backend framework",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    setLoadingMessage(`Generating ${selectedFramework} backend...`);
    try {
      const response = await apiRequest('POST', '/api/generate-backend', {
        framework: selectedFramework,
        existingFiles: files,
        prompt: backendPrompt,
      });
      const data = await response.json();
      // Merge backend files with existing files - they should be in the same tree
      setFiles(data.files);
      setBackendPrompt('');
      setShowBackendDialog(false);

      // Save merged project
      // Assuming saveProject exists and handles saving the current state
      // If saveProject is not defined, this line should be removed or adjusted
      // For now, we'll assume it's handled elsewhere or needs to be implemented.
      // For the purpose of this edit, we focus on merging files.

      toast({
        title: "Backend generated",
        description: `Successfully generated ${selectedFramework} backend. Check the file explorer to see all files.`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to generate backend',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
      setLoadingMessage('');
    }
  };

  const saveProject = async () => {
    const projectName = prompt('Enter project name:');
    if (!projectName) return;

    try {
      await apiRequest('POST', '/api/projects', {
        name: projectName,
        url,
        files,
        currentFileId,
        framework,
      });

      await loadProjects();
      toast({
        title: 'Project saved',
        description: `Project "${projectName}" saved successfully`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to save project',
        variant: 'destructive',
      });
    }
  };

  const handleLoadProject = (project: Project) => {
    setFiles(project.files);
    setUrl(project.url || '');
    setCurrentFileId(project.currentFileId);
    setFramework(project.framework || 'nodejs');

    toast({
      title: 'Project loaded',
      description: `Project "${project.name}" loaded successfully`,
    });
  };

  const handleDeleteProject = async (projectId: string) => {
    try {
      await apiRequest('DELETE', `/api/projects/${projectId}`);
      await loadProjects();
      toast({
        title: 'Project deleted',
        description: 'Project deleted successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete project',
        variant: 'destructive',
      });
    }
  };

  const handleExport = async () => {
    if (files.length === 0) {
      toast({
        title: 'No files',
        description: 'No files to export',
        variant: 'destructive',
      });
      return;
    }

    try {
      const zip = new JSZip();

      const addFilesToZip = (nodes: FileNode[], folder: JSZip) => {
        nodes.forEach((node) => {
          if (node.type === 'file') {
            folder.file(node.name, node.content || '');
          } else if (node.type === 'folder' && node.children) {
            const subFolder = folder.folder(node.name);
            if (subFolder) {
              addFilesToZip(node.children, subFolder);
            }
          }
        });
      };

      addFilesToZip(files, zip);

      const blob = await zip.generateAsync({ type: 'blob' });
      const downloadUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = 'project.zip';
      a.click();
      URL.revokeObjectURL(downloadUrl);

      toast({
        title: 'Success!',
        description: 'Project exported successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to export project',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-background">
      <Header
        url={url}
        prompt={prompt}
        framework={framework}
        onUrlChange={setUrl}
        onPromptChange={setPrompt}
        onFrameworkChange={setFramework}
        onClone={handleClone}
        onGenerateBackend={() => setShowBackendDialog(true)} // Open dialog instead of direct generation
        onOpenProjects={() => setIsProjectsModalOpen(true)}
        onExport={handleExport}
        isCloning={isCloning}
        isGenerating={isGenerating}
      />

      <div className="flex-1 overflow-hidden">
        {isMobile ? (
          <Tabs defaultValue="files" className="h-full flex flex-col">
            <TabsList className="w-full rounded-none border-b bg-muted/30 h-12">
              <TabsTrigger value="files" className="flex-1">Files</TabsTrigger>
              <TabsTrigger value="editor" className="flex-1">Editor</TabsTrigger>
              <TabsTrigger value="preview" className="flex-1">Preview</TabsTrigger>
            </TabsList>
            <TabsContent value="files" className="flex-1 mt-0 overflow-hidden">
              <FileExplorer
                files={files}
                selectedFileId={currentFileId}
                onFileSelect={handleFileSelect}
              />
            </TabsContent>
            <TabsContent value="editor" className="flex-1 mt-0 overflow-hidden">
              <CodeEditorPanel
                currentFile={currentFile}
                onCodeChange={handleCodeChange}
                versionHistory={versionHistory}
                onRevertVersion={handleRevertVersion}
              />
            </TabsContent>
            <TabsContent value="preview" className="flex-1 mt-0 overflow-hidden">
              <PreviewPanel files={files} />
            </TabsContent>
          </Tabs>
        ) : (
          <ResizablePanelGroup direction="horizontal">
            <ResizablePanel defaultSize={20} minSize={15} className="hidden md:block">
              <FileExplorer
                files={files}
                selectedFileId={currentFileId}
                onFileSelect={handleFileSelect}
              />
            </ResizablePanel>

            <ResizableHandle className="hidden md:flex" />

            <ResizablePanel defaultSize={40} minSize={30}>
              <CodeEditorPanel
                currentFile={currentFile}
                onCodeChange={handleCodeChange}
                versionHistory={versionHistory}
                onRevertVersion={handleRevertVersion}
              />
            </ResizablePanel>

            <ResizableHandle />

            <ResizablePanel defaultSize={40} minSize={30}>
              <PreviewPanel files={files} />
            </ResizablePanel>
          </ResizablePanelGroup>
        )}
      </div>

      <ProjectsModal
        isOpen={isProjectsModalOpen}
        onClose={() => setIsProjectsModalOpen(false)}
        projects={projects}
        onLoadProject={handleLoadProject}
        onDeleteProject={handleDeleteProject}
        onSaveProject={saveProject} // Pass saveProject handler
      />

      {/* Backend Generation Dialog */}
      {showBackendDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h2 className="text-xl font-bold mb-4">Generate Backend Code</h2>
            <div className="mb-4">
              <label htmlFor="framework" className="block text-sm font-medium text-gray-700">
                Framework
              </label>
              <select
                id="framework"
                value={selectedFramework || ''}
                onChange={(e) => setSelectedFramework(e.target.value as 'nodejs' | 'python' | 'go')}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              >
                <option value="" disabled>Select a framework</option>
                <option value="nodejs">Node.js</option>
                <option value="python">Python</option>
                <option value="go">Go</option>
              </select>
            </div>
            <div className="mb-4">
              <label htmlFor="backendPrompt" className="block text-sm font-medium text-gray-700">
                Prompt
              </label>
              <textarea
                id="backendPrompt"
                rows={4}
                value={backendPrompt}
                onChange={(e) => setBackendPrompt(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2"
                placeholder="Describe the backend functionality you need..."
              ></textarea>
            </div>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowBackendDialog(false)}
                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Cancel
              </button>
              <button
                onClick={handleGenerateBackend}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Generate
              </button>
            </div>
          </div>
        </div>
      )}

      {(isCloning || isGenerating) && <LoadingOverlay message={loadingMessage} />}
    </div>
  );
}

// Helper functions
function findFileById(files: FileNode[], id: string): FileNode | undefined {
  for (const file of files) {
    if (file.id === id) return file;
    if (file.type === 'folder' && file.children) {
      const found = findFileById(file.children, id);
      if (found) return found;
    }
  }
  return undefined;
}

function updateFileContent(files: FileNode[], id: string, content: string): FileNode[] {
  return files.map((file) => {
    if (file.id === id) {
      return { ...file, content };
    }
    if (file.type === 'folder' && file.children) {
      return { ...file, children: updateFileContent(file.children, id, content) };
    }
    return file;
  });
}

function findFileByExtension(files: FileNode[], ext: string): FileNode | null {
  for (const file of files) {
    if (file.type === 'file' && file.name.endsWith(ext)) {
      return file;
    }
    if (file.type === 'folder' && file.children) {
      const found = findFileByExtension(file.children, ext);
      if (found) return found;
    }
  }
  return null;
}