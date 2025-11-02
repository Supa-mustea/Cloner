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
    if (files.length === 0) {
      toast({
        title: 'No files',
        description: 'Clone a website first before generating backend code',
        variant: 'destructive',
      });
      return;
    }

    setIsGenerating(true);
    setLoadingMessage(`Generating ${framework} backend...`);

    try {
      const response = await apiRequest('POST', '/api/generate-backend', { 
        framework, 
        files, 
        prompt 
      });
      const data = await response.json();
      setFiles(data.files);

      toast({
        title: 'Success!',
        description: `${framework} backend generated successfully`,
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

  const handleSaveProject = async (name: string) => {
    try {
      await apiRequest('POST', '/api/projects', {
        name,
        url,
        files,
        currentFileId,
        framework,
      });

      await loadProjects();
      toast({
        title: 'Project saved',
        description: `Project "${name}" saved successfully`,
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
    <div className="h-screen flex flex-col bg-background text-foreground overflow-hidden">
      <Header
        url={url}
        prompt={prompt}
        framework={framework}
        onUrlChange={setUrl}
        onPromptChange={setPrompt}
        onFrameworkChange={setFramework}
        onClone={handleClone}
        onGenerateBackend={handleGenerateBackend}
        onOpenProjects={() => setIsProjectsModalOpen(true)}
        onExport={handleExport}
        isCloning={isCloning}
        isGenerating={isGenerating}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* File Explorer */}
        <div className="w-64 flex-shrink-0">
          <FileExplorer
            files={files}
            selectedFileId={currentFileId}
            onFileSelect={handleFileSelect}
          />
        </div>

        {/* Code Editor */}
        <div className="flex-1 min-w-0 border-r border-border">
          <CodeEditorPanel
            currentFile={currentFile}
            onCodeChange={handleCodeChange}
            versionHistory={versionHistory}
            onRevertVersion={handleRevertVersion}
          />
        </div>

        {/* Preview */}
        <div className="flex-1 min-w-0">
          <PreviewPanel files={files} />
        </div>
      </div>

      <ProjectsModal
        isOpen={isProjectsModalOpen}
        onClose={() => setIsProjectsModalOpen(false)}
        projects={projects}
        onLoadProject={handleLoadProject}
        onDeleteProject={handleDeleteProject}
        onSaveProject={handleSaveProject}
      />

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
