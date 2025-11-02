import { useState } from 'react';
import { Project } from '@shared/schema';
import { X, Folder, Trash2, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface ProjectsModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: Project[];
  onLoadProject: (project: Project) => void;
  onDeleteProject: (projectId: string) => void;
  onSaveProject: (name: string) => void;
}

export function ProjectsModal({
  isOpen,
  onClose,
  projects,
  onLoadProject,
  onDeleteProject,
  onSaveProject,
}: ProjectsModalProps) {
  const [projectName, setProjectName] = useState('');

  const handleSave = () => {
    if (projectName.trim()) {
      onSaveProject(projectName.trim());
      setProjectName('');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden bg-popover border-popover-border">
        <DialogHeader className="border-b border-popover-border pb-4">
          <DialogTitle className="text-xl font-bold">Projects</DialogTitle>
        </DialogHeader>
        
        <div className="flex gap-6 overflow-hidden">
          {/* Project List */}
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-4">
            <h3 className="text-sm font-semibold mb-3">Saved Projects</h3>
            {projects.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Folder className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-sm">No saved projects yet</p>
                <p className="text-xs mt-2">Save your current project to get started</p>
              </div>
            ) : (
              <div className="space-y-2">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="bg-card border border-card-border rounded-md p-4 hover-elevate active-elevate-2"
                    data-testid={`project-${project.id}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm mb-1 truncate" data-testid={`text-project-name-${project.id}`}>
                          {project.name}
                        </h4>
                        {project.url && (
                          <p className="text-xs text-muted-foreground truncate mb-2">
                            {project.url}
                          </p>
                        )}
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{project.files.length} files</span>
                          <span>•</span>
                          <span>{new Date(project.updatedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => {
                            onLoadProject(project);
                            onClose();
                          }}
                          data-testid={`button-load-${project.id}`}
                        >
                          Load
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onDeleteProject(project.id)}
                          data-testid={`button-delete-${project.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Save Form */}
          <div className="w-80 border-l border-popover-border pl-6">
            <h3 className="text-sm font-semibold mb-4">Save Current Project</h3>
            <div className="space-y-4">
              <div>
                <Label htmlFor="project-name" className="text-sm">Project Name</Label>
                <Input
                  id="project-name"
                  placeholder="My Awesome Project"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleSave();
                    }
                  }}
                  className="mt-2"
                  data-testid="input-project-name"
                />
              </div>
              <Button
                onClick={handleSave}
                disabled={!projectName.trim()}
                className="w-full"
                data-testid="button-save-project"
              >
                <Download className="h-4 w-4 mr-2" />
                Save Project
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
