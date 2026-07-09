import React from 'react';
import { Verse } from '../lib/types';
import { cn } from '../lib/utils';
import { Info, BookOpen } from 'lucide-react';
import { tokenizeReference } from '../lib/bible-utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface VerseRowProps {
  verse: Verse;
  /** If provided, clicking a citation opens the Bible reader at that verse */
  onOpenBible?: (citation: string) => void;
}

export function VerseRow({ verse, onOpenBible }: VerseRowProps) {
  const tokens = tokenizeReference(verse.reference);

  const BadgeContent = (
    <div
      className={cn(
        "inline-flex flex-wrap items-center gap-x-0.5 gap-y-1 rounded-full px-3 py-1 font-serif text-sm font-bold shadow-sm",
        verse.isObjVerse
          ? "bg-muted/30 border border-muted text-muted-foreground"
          : "bg-primary/10 border border-primary/20 text-primary",
      )}
    >
      {verse.isObjVerse && <span className="text-xl leading-none font-sans mr-1">*</span>}
      {tokens.map((tok, i) =>
        tok.type === 'citation' && onOpenBible ? (
          <span
            key={i}
            className="inline-flex items-center gap-0.5 cursor-pointer rounded-full px-1 -mx-1 hover:bg-primary/20 transition-colors group/badge"
            onClick={() => onOpenBible(tok.citation!)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpenBible(tok.citation!); } }}
            aria-label={`Open ${tok.citation} in Bible reader`}
          >
            <BookOpen className="h-3 w-3 opacity-50 group-hover/badge:opacity-100 transition-opacity shrink-0" />
            {tok.text}
          </span>
        ) : (
          <span key={i} className="whitespace-pre">{tok.text}</span>
        )
      )}
    </div>
  );

  return (
    <div className="group flex flex-col sm:flex-row items-start gap-4 py-4 border-b border-border/50 last:border-0 hover:bg-accent/50 px-2 -mx-2 rounded-md transition-colors">
      <div className="shrink-0 pt-1">
        {verse.isObjVerse ? (
          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>{BadgeContent}</div>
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
          BadgeContent
        )}
      </div>
      <div className="flex-1 text-lg font-body leading-relaxed text-foreground">
        {verse.text}
      </div>
    </div>
  );
}
