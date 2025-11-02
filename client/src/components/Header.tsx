import { useState } from 'react';
import { Code2, Download, FolderOpen, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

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
  return (
    <header className="min-h-16 bg-card border-b border-border px-3 sm:px-6 py-2 sm:py-0 flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-4">
      {/* Logo */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
          <Code2 className="h-5 w-5 text-primary-foreground" />
        </div>
        <span className="text-xl font-bold hidden sm:block">AI Cloner</span>
      </div>

      {/* URL Input */}
      <div className="flex-1 w-full sm:w-auto sm:max-w-md order-3 sm:order-none">
        <Input
          placeholder="https://example.com"
          value={url}
          onChange={(e) => onUrlChange(e.target.value)}
          className="h-10 bg-muted border-border text-sm"
          data-testid="input-url"
        />
      </div>

      {/* Prompt Input */}
      <div className="flex-1 max-w-lg hidden lg:block">
        <Textarea
          placeholder="Optional: Describe what you want to clone or modify..."
          value={prompt}
          onChange={(e) => onPromptChange(e.target.value)}
          className="min-h-10 max-h-20 resize-none bg-muted border-border text-sm"
          rows={1}
          data-testid="input-prompt"
        />
      </div>

      {/* Framework Selector */}
      <Select value={framework} onValueChange={(value) => onFrameworkChange(value as 'nodejs' | 'python' | 'go')}>
        <SelectTrigger className="w-32 sm:w-40 bg-muted border-border text-sm" data-testid="select-framework">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="nodejs" data-testid="option-nodejs">
            <div className="flex items-center gap-2">
              <span className="text-green-500">●</span>
              <span>Node.js</span>
            </div>
          </SelectItem>
          <SelectItem value="python" data-testid="option-python">
            <div className="flex items-center gap-2">
              <span className="text-blue-500">●</span>
              <span>Python</span>
            </div>
          </SelectItem>
          <SelectItem value="go" data-testid="option-go">
            <div className="flex items-center gap-2">
              <span className="text-cyan-500">●</span>
              <span>Go</span>
            </div>
          </SelectItem>
        </SelectContent>
      </Select>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 flex-shrink-0 order-2 sm:order-none ml-auto sm:ml-0">
        <Button
          onClick={onClone}
          disabled={!url || isCloning}
          data-testid="button-clone"
          size="sm"
          className="h-10"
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
        
        <Button
          variant="secondary"
          onClick={onGenerateBackend}
          disabled={isGenerating}
          data-testid="button-generate-backend"
          size="sm"
          className="hidden md:flex h-10"
        >
          {isGenerating ? 'Generating...' : 'Generate Backend'}
        </Button>

        <Button
          variant="secondary"
          onClick={onOpenProjects}
          data-testid="button-projects"
          size="sm"
          className="hidden sm:flex h-10"
        >
          <FolderOpen className="h-4 w-4 sm:mr-2" />
          <span className="hidden lg:inline">Projects</span>
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={onExport}
          data-testid="button-export"
          className="h-10 w-10"
        >
          <Download className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
