import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { BibleBook, BookManifestEntry, BibleChapter, CrossRef } from '../lib/bible-utils';
import { BiblePosition } from '../hooks/use-bible';
import { Link } from 'wouter';

interface BibleReaderProps {
  /** All props are passed down from CategoryDetail via useBible() */
  manifest: BookManifestEntry[] | null;
  crossRefIndex: Record<string, CrossRef[]>;
  position: BiblePosition | null;
  book: BibleBook | null;
  currentChapter: BibleChapter | null;
  loading: boolean;
  error: string | null;
  navigateTo: (citation: string) => void;
  navigateToPosition: (pos: BiblePosition) => void;
  goToChapter: (chapter: number) => void;
  onClose?: () => void;
  className?: string;
}

export function BibleReader({
  manifest, crossRefIndex, position, book, currentChapter,
  loading, error, navigateToPosition, goToChapter, onClose, className
}: BibleReaderProps) {

  // Scroll target verse into view
  const verseRefs = useRef<Record<number, HTMLElement | null>>({});
  useEffect(() => {
    if (!position?.verse) return;
    const el = verseRefs.current[position.verse];
    if (el) {
      setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
    }
  }, [position?.verse, position?.chapter, currentChapter]);

  const [activePopover, setActivePopover] = useState<number | null>(null);

  const totalChapters = book?.chapters.length ?? 0;
  const currentChNum = position?.chapter ?? 1;

  function prevChapter() { if (currentChNum > 1) goToChapter(currentChNum - 1); }
  function nextChapter() { if (currentChNum < totalChapters) goToChapter(currentChNum + 1); }

  function getVerseCategories(verseNum: number): CrossRef[] {
    if (!book) return [];
    const key = `${book.name}:${currentChNum}:${verseNum}`;
    return crossRefIndex[key] ?? [];
  }

  // ── Loading / empty state ─────────────────────────────────────────────────
  if (!manifest) {
    return (
      <div className={cn("flex items-center justify-center h-48 text-muted-foreground", className)}>
        <BookOpen className="mr-2 h-5 w-5 animate-pulse" /> Loading Bible…
      </div>
    );
  }

  return (
    <div
      className={cn("flex flex-col h-full min-h-0 bg-card border border-border rounded-lg overflow-hidden", className)}
      onClick={() => setActivePopover(null)}
    >
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-border bg-background/60 shrink-0 flex-wrap">
        <BookOpen className="h-4 w-4 text-primary shrink-0" />
        <span className="font-serif font-bold text-sm text-primary tracking-wide whitespace-nowrap">Douay-Rheims</span>

        {/* Book selector */}
        <select
          value={position?.bookSlug ?? ''}
          onChange={e => {
            const slug = e.target.value;
            if (slug) navigateToPosition({ bookSlug: slug, chapter: 1, verse: 1 });
          }}
          className="flex-1 min-w-0 max-w-[200px] text-sm font-serif bg-background border border-border rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
        >
          <option value="" disabled>Select book…</option>
          {manifest.map(b => (
            <option key={b.slug} value={b.slug}>{b.name}</option>
          ))}
        </select>

        {/* Chapter navigation */}
        {position && book && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={prevChapter}
              disabled={currentChNum <= 1}
              className="p-1 rounded hover:bg-accent disabled:opacity-30 transition-colors"
              aria-label="Previous chapter"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <select
              value={currentChNum}
              onChange={e => goToChapter(Number(e.target.value))}
              className="text-sm font-serif bg-background border border-border rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer w-20"
              aria-label="Chapter"
            >
              {book.chapters.map(c => (
                <option key={c.chapter} value={c.chapter}>Ch. {c.chapter}</option>
              ))}
            </select>
            <button
              onClick={nextChapter}
              disabled={currentChNum >= totalChapters}
              className="p-1 rounded hover:bg-accent disabled:opacity-30 transition-colors"
              aria-label="Next chapter"
            >
              <ChevronLeft className="h-4 w-4 rotate-180" />
            </button>
          </div>
        )}

        {onClose && (
          <button
            onClick={onClose}
            className="ml-auto p-1 rounded hover:bg-accent transition-colors shrink-0"
            aria-label="Close Bible reader"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* ── Legend ─────────────────────────────────────────────────────── */}
      {position && (
        <div className="px-3 py-1.5 border-b border-border/50 bg-primary/5 text-xs text-muted-foreground flex items-center gap-2 shrink-0 flex-wrap">
          <span className="inline-block w-2 h-2 rounded-sm bg-primary/40 border border-primary/50 shrink-0" />
          <span>Highlighted verse appears in the library — click to see where</span>
        </div>
      )}

      {/* ── Body ───────────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto p-4 scroll-smooth">
        {!position && (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-center py-12">
            <BookOpen className="h-12 w-12 text-primary/30" />
            <p className="text-muted-foreground font-serif text-lg">
              Click any citation badge in Scriptural Evidence<br />to open that verse here.
            </p>
            <p className="text-muted-foreground text-sm">Or select a book above to browse freely.</p>
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center h-32 text-muted-foreground gap-2">
            <BookOpen className="h-5 w-5 animate-pulse" /> Loading…
          </div>
        )}

        {error && <div className="text-destructive text-sm p-4">{error}</div>}

        {!loading && !error && position && currentChapter && (
          <>
            <h2 className="font-serif font-bold text-2xl text-foreground mb-6 text-center">
              {book?.name} {currentChapter.chapter}
            </h2>

            <div>
              {currentChapter.verses.map(v => {
                const cats = getVerseCategories(v.verse);
                const isHighlighted = cats.length > 0;
                const isTarget = v.verse === position.verse;
                const isOpen = activePopover === v.verse;

                return (
                  <div
                    key={v.verse}
                    ref={el => { verseRefs.current[v.verse] = el; }}
                    className={cn(
                      "relative flex gap-3 px-2 py-1.5 rounded-md -mx-1 transition-colors",
                      isTarget && "bg-primary/15 ring-1 ring-primary/30",
                      !isTarget && isHighlighted && "hover:bg-primary/8",
                      isHighlighted && "cursor-pointer",
                    )}
                    onClick={isHighlighted ? (e) => {
                      e.stopPropagation();
                      setActivePopover(isOpen ? null : v.verse);
                    } : undefined}
                  >
                    <span className={cn(
                      "shrink-0 text-xs font-bold font-serif pt-0.5 w-6 text-right select-none leading-6",
                      isHighlighted ? "text-primary" : "text-muted-foreground",
                    )}>
                      {v.verse}
                    </span>

                    <span className={cn(
                      "text-[15px] font-body leading-relaxed flex-1",
                      isTarget ? "text-foreground font-medium" : "text-foreground/90",
                      isHighlighted && "border-l-2 border-primary/50 pl-2",
                    )}>
                      {v.text}
                    </span>

                    {isHighlighted && (
                      <span className="shrink-0 self-start mt-2 w-2 h-2 rounded-full bg-primary/60 group-hover:opacity-100" />
                    )}

                    {/* Categories popover */}
                    {isOpen && (
                      <div
                        className="absolute left-0 top-full mt-1 z-50 w-72 bg-popover border border-border rounded-lg shadow-xl p-3 animate-in slide-in-from-top-2 fade-in duration-150"
                        onClick={e => e.stopPropagation()}
                      >
                        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 font-serif">
                          Found in the Library
                        </p>
                        <ul className="space-y-1">
                          {cats.map(cat => (
                            <li key={cat.categoryId}>
                              <Link
                                href={`/category/${cat.categoryId}`}
                                className="flex items-center gap-2 text-sm text-primary hover:underline font-serif"
                                onClick={() => setActivePopover(null)}
                              >
                                <span className="h-1.5 w-1.5 rounded-full bg-primary inline-block shrink-0" />
                                {cat.categoryName}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
