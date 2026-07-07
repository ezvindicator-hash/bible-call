import React from 'react';
import { Verse } from '../lib/types';
import { cn } from '../lib/utils';
import { Info } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function VerseRow({ verse }: { verse: Verse }) {
  return (
    <div className="group flex flex-col sm:flex-row items-start gap-4 py-4 border-b border-border/50 last:border-0 hover:bg-accent/50 px-2 -mx-2 rounded-md transition-colors">
      <div className="shrink-0 pt-1">
        {verse.isObjVerse ? (
          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-muted/30 border border-muted px-3 py-1 font-serif text-sm font-semibold text-muted-foreground shadow-sm cursor-help">
                  <span className="text-xl leading-none font-sans">*</span>
                  {verse.reference}
                </div>
              </TooltipTrigger>
              <TooltipContent side="top" className="bg-popover text-popover-foreground border border-border shadow-md">
                <p className="flex items-center gap-2">
                  <Info className="h-4 w-4 text-muted-foreground" />
                  Common objection — answered in context
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          <div className="inline-flex items-center rounded-full bg-primary/10 border border-primary/20 px-3 py-1 font-serif text-sm font-bold text-primary shadow-sm">
            {verse.reference}
          </div>
        )}
      </div>
      <div className="flex-1 text-lg font-body leading-relaxed text-foreground">
        {verse.text}
      </div>
    </div>
  );
}
