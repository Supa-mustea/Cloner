
import { useState } from 'react';
import { Code2, Sparkles, FolderOpen, Download, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface HeaderProps {
  url: string;
  prompt: string;
  framework: 'nodejs' | 'python' | 'go';
  onUrlChange: (url: string) => void;
  onPromptChange: (prompt: string) => void;
  onFrameworkChange: (framework: 'nodejs' | 'python' | 'go') => void;
  onClone: () => void;
  onGenerateBackend: () => void;
  onOpenProjects: () => void;
  onExport: () => void;
  isCloning: boolean;
  isGenerating: boolean;
}

export function Header({
  url,
  prompt,
  framework,
  onUrlChange,
  onPromptChange,
  onFrameworkChange,
  onClone,
  onGenerateBackend,
  onOpenProjects,
  onExport,
  isCloning,
  isGenerating,
}: HeaderProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <header className="bg-card border-b border-border">
      {/* Main Header Row */}
      <div className="px-3 sm:px-6 py-3 flex items-center gap-2 sm:gap-4">
        {/* Logo */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
            <Code2 className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold hidden sm:block">AI Cloner</span>
        </div>

        {/* URL Input - Always visible */}
        <div className="flex-1 min-w-0">
          <Input
            placeholder="https://example.com"
            value={url}
            onChange={(e) => onUrlChange(e.target.value)}
            className="h-9 sm:h-10 bg-muted border-border text-sm"
            data-testid="input-url"
          />
        </div>

        {/* Clone Button */}
        <Button
          onClick={onClone}
          disabled={!url || isCloning}
          data-testid="button-clone"
          size="sm"
          className="h-9 sm:h-10 flex-shrink-0"
        >
          {isCloning ? (
            <>
              <div className="h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin sm:mr-2" />
              <span className="hidden sm:inline">Cloning...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Clone</span>
            </>
          )}
        </Button>

        {/* More Options - Mobile */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild className="md:hidden">
            <Button variant="outline" size="sm" className="h-9">
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={() => setIsExpanded(!isExpanded)}>
              {isExpanded ? 'Hide' : 'Show'} Advanced Options
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onGenerateBackend} disabled={isGenerating}>
              Generate Backend
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onOpenProjects}>
              Projects
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onExport}>
              Export
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2 flex-shrink-0">
          <Button
            variant="secondary"
            onClick={onGenerateBackend}
            disabled={isGenerating}
            data-testid="button-generate-backend"
            size="sm"
            className="h-10"
          >
            {isGenerating ? 'Generating...' : 'Generate Backend'}
          </Button>

          <Button
            variant="secondary"
            onClick={onOpenProjects}
            data-testid="button-projects"
            size="sm"
            className="h-10"
          >
            <FolderOpen className="h-4 w-4 sm:mr-2" />
            <span className="hidden lg:inline">Projects</span>
          </Button>

          <Button
            variant="secondary"
            onClick={onExport}
            data-testid="button-export"
            size="sm"
            className="h-10"
          >
            <Download className="h-4 w-4 sm:mr-2" />
            <span className="hidden lg:inline">Export</span>
          </Button>
        </div>
      </div>

      {/* Advanced Options Row - Mobile/Tablet */}
      {(isExpanded || window.innerWidth >= 768) && (
        <div className="px-3 sm:px-6 pb-3 flex flex-col sm:flex-row gap-2 sm:gap-4 border-t border-border pt-3 md:border-t-0 md:pt-0">
          {/* Prompt Input */}
          <div className="flex-1">
            <Input
              placeholder="Describe your changes (optional)"
              value={prompt}
              onChange={(e) => onPromptChange(e.target.value)}
              className="h-9 sm:h-10 bg-muted border-border text-sm"
              data-testid="input-prompt"
            />
          </div>

          {/* Framework Selector */}
          <div className="w-full sm:w-40">
            <Select value={framework} onValueChange={onFrameworkChange}>
              <SelectTrigger className="h-9 sm:h-10 bg-muted border-border" data-testid="select-framework">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="nodejs">Node.js</SelectItem>
                <SelectItem value="python">Python</SelectItem>
                <SelectItem value="go">Go</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      )}
    </header>
  );
}
