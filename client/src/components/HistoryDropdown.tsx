import { useState } from 'react';
import { VersionSnapshot } from '@shared/schema';
import { History, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { MonacoEditor } from './MonacoEditor';
import { cn } from '@/lib/utils';

interface HistoryDropdownProps {
  versions: VersionSnapshot[];
  onRevert: (snapshot: VersionSnapshot) => void;
}

export function HistoryDropdown({ versions, onRevert }: HistoryDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredVersion, setHoveredVersion] = useState<VersionSnapshot | null>(null);

  if (versions.length === 0) {
    return (
      <Button variant="ghost" size="sm" disabled data-testid="button-history-disabled">
        <History className="h-4 w-4" />
      </Button>
    );
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" data-testid="button-history">
          <History className="h-4 w-4 mr-2" />
          <span className="text-xs px-1.5 py-0.5 bg-primary text-primary-foreground rounded">
            {versions.length}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent 
        className="w-[52rem] max-h-[32rem] p-0 bg-popover border-popover-border" 
        align="end"
        data-testid="popover-history"
      >
        <div className="flex h-[32rem]">
          {/* Version List */}
          <div className="w-1/3 border-r border-popover-border overflow-y-auto custom-scrollbar">
            <div className="p-3 border-b border-popover-border">
              <h3 className="text-sm font-semibold">Version History</h3>
            </div>
            <div className="p-2">
              {versions.map((version, index) => {
                const isCurrent = index === 0;
                const isHovered = hoveredVersion?.id === version.id;
                
                return (
                  <div
                    key={version.id}
                    className={cn(
                      "p-2 rounded-md cursor-pointer transition-colors mb-1",
                      isHovered && "bg-accent",
                      !isHovered && "hover-elevate"
                    )}
                    onMouseEnter={() => setHoveredVersion(version)}
                    data-testid={`version-item-${index}`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-muted-foreground">
                        {new Date(version.timestamp).toLocaleString()}
                      </span>
                      {isCurrent && (
                        <span className="text-xs px-2 py-0.5 bg-primary text-primary-foreground rounded">
                          Current
                        </span>
                      )}
                    </div>
                    {version.label && (
                      <p className="text-sm mb-2">{version.label}</p>
                    )}
                    {!isCurrent && (
                      <Button
                        variant="default"
                        size="sm"
                        className="w-full text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRevert(version);
                          setIsOpen(false);
                        }}
                        data-testid={`button-revert-${index}`}
                      >
                        <RotateCcw className="h-3 w-3 mr-1" />
                        Revert
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Code Preview */}
          <div className="w-2/3 flex flex-col">
            <div className="p-3 border-b border-popover-border">
              <h3 className="text-sm font-semibold">Preview</h3>
            </div>
            <div className="flex-1 overflow-hidden">
              {hoveredVersion ? (
                <MonacoEditor
                  value={hoveredVersion.content}
                  language="javascript"
                  readOnly
                />
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground">
                  <p className="text-sm">Hover over a version to preview</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
