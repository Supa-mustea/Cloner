import { useEffect, useRef, useState } from 'react';
import { RefreshCw, Maximize2, Minimize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FileNode } from '@shared/schema';

interface PreviewPanelProps {
  files: FileNode[];
}

export function PreviewPanel({ files }: PreviewPanelProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [previewContent, setPreviewContent] = useState('');

  useEffect(() => {
    // Generate preview HTML from files
    const htmlFile = findFileByExtension(files, '.html') || findFileByName(files, 'index.html');
    const cssFiles = findAllFilesByExtension(files, '.css');
    const jsFiles = findAllFilesByExtension(files, '.js');

    if (htmlFile) {
      let html = htmlFile.content || '';
      
      // Inject CSS
      const cssContent = cssFiles.map(f => f.content || '').join('\n');
      if (cssContent) {
        html = html.replace('</head>', `<style>${cssContent}</style></head>`);
      }
      
      // Inject JS
      const jsContent = jsFiles.map(f => f.content || '').join('\n');
      if (jsContent) {
        html = html.replace('</body>', `<script>${jsContent}</script></body>`);
      }
      
      setPreviewContent(html);
    } else {
      setPreviewContent('<div style="display: flex; align-items: center; justify-content: center; height: 100vh; font-family: system-ui; color: #666;">No HTML file found</div>');
    }
  }, [files]);

  const handleRefresh = () => {
    if (iframeRef.current) {
      iframeRef.current.src = iframeRef.current.src;
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="h-10 px-3 flex items-center justify-between border-b border-border bg-muted/30">
        <span className="text-sm font-semibold">Live Preview</span>
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleRefresh}
            data-testid="button-refresh-preview"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleFullscreen}
            data-testid="button-toggle-fullscreen"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
        </div>
      </div>
      <div className={`flex-1 bg-white ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
        {isFullscreen && (
          <div className="h-10 px-3 flex items-center justify-between border-b border-border bg-muted/30">
            <span className="text-sm font-semibold text-foreground">Live Preview</span>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleFullscreen}
              data-testid="button-close-fullscreen"
            >
              <Minimize2 className="h-4 w-4" />
            </Button>
          </div>
        )}
        <iframe
          ref={iframeRef}
          srcDoc={previewContent}
          className="w-full h-full border-0"
          title="Live Preview"
          data-testid="iframe-preview"
          sandbox="allow-scripts"
        />
      </div>
    </div>
  );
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

function findFileByName(files: FileNode[], name: string): FileNode | null {
  for (const file of files) {
    if (file.type === 'file' && file.name === name) {
      return file;
    }
    if (file.type === 'folder' && file.children) {
      const found = findFileByName(file.children, name);
      if (found) return found;
    }
  }
  return null;
}

function findAllFilesByExtension(files: FileNode[], ext: string): FileNode[] {
  const result: FileNode[] = [];
  for (const file of files) {
    if (file.type === 'file' && file.name.endsWith(ext)) {
      result.push(file);
    }
    if (file.type === 'folder' && file.children) {
      result.push(...findAllFilesByExtension(file.children, ext));
    }
  }
  return result;
}
