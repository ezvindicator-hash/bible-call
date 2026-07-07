import React from 'react';
import { cn } from '../lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

interface SidebarProps {
  groups: string[];
  selectedGroup: string | null;
  setSelectedGroup: (group: string | null) => void;
  className?: string;
}

export function Sidebar({ groups, selectedGroup, setSelectedGroup, className }: SidebarProps) {
  return (
    <div className={cn("pb-12", className)}>
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-xl font-serif font-bold tracking-tight text-primary">
            Categories
          </h2>
          <ScrollArea className="h-[calc(100vh-10rem)] px-1">
            <div className="space-y-1 p-2">
              <button
                onClick={() => setSelectedGroup(null)}
                className={cn(
                  "w-full flex items-center rounded-md px-3 py-2.5 text-base hover:bg-accent hover:text-accent-foreground transition-colors",
                  selectedGroup === null ? "bg-accent text-accent-foreground font-medium" : "text-muted-foreground"
                )}
                data-testid="button-group-all"
              >
                All Topics
              </button>
              {groups.map((group) => (
                <button
                  key={group}
                  onClick={() => setSelectedGroup(group)}
                  className={cn(
                    "w-full flex items-center rounded-md px-3 py-2.5 text-base hover:bg-accent hover:text-accent-foreground transition-colors",
                    selectedGroup === group ? "bg-accent text-accent-foreground font-medium" : "text-muted-foreground"
                  )}
                  data-testid={`button-group-${group.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {group}
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}

export function MobileGroupChips({ groups, selectedGroup, setSelectedGroup }: SidebarProps) {
  return (
    <div className="flex overflow-x-auto pb-4 pt-2 hide-scrollbar gap-2 px-4 md:hidden">
      <button
        onClick={() => setSelectedGroup(null)}
        className={cn(
          "whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium border transition-colors",
          selectedGroup === null 
            ? "bg-primary text-primary-foreground border-primary" 
            : "bg-card text-foreground border-border hover:bg-accent"
        )}
      >
        All Topics
      </button>
      {groups.map((group) => (
        <button
          key={group}
          onClick={() => setSelectedGroup(group)}
          className={cn(
            "whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium border transition-colors",
            selectedGroup === group 
              ? "bg-primary text-primary-foreground border-primary" 
              : "bg-card text-foreground border-border hover:bg-accent"
          )}
        >
          {group}
        </button>
      ))}
    </div>
  );
}
