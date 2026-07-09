import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'wouter';
import { useCategory } from '../hooks/use-library';
import { Link } from 'wouter';
import { ArrowLeft, ChevronDown, BookOpen, BookText } from 'lucide-react';
import { VerseRow } from '../components/VerseRow';
import { FatherQuote } from '../components/FatherQuote';
import { OrnamentalDivider } from '../components/OrnamentalDivider';
import { BibleReader } from '../components/BibleReader';
import { useBible } from '../hooks/use-bible';
import { cn } from '../lib/utils';
import { useIsMobile } from '../hooks/use-mobile';

type PanelTab = 'scripture' | 'bible';

export default function CategoryDetail() {
  const params = useParams<{ id: string }>();
  const category = useCategory(params.id || '');
  const isMobile = useIsMobile();
  const bible = useBible();

  const [activeTab, setActiveTab] = useState<PanelTab>('scripture');
  const [bibleOpen, setBibleOpen] = useState(false);

  // Reset panel state when navigating to a new category
  useEffect(() => {
    window.scrollTo(0, 0);
    setBibleOpen(false);
    setActiveTab('scripture');
  }, [params.id]);

  const handleOpenBible = useCallback((citation: string) => {
    bible.navigateTo(citation);
    setBibleOpen(true);
    if (isMobile) setActiveTab('bible');
  }, [bible.navigateTo, isMobile]);

  const handleCloseBible = useCallback(() => {
    setBibleOpen(false);
    if (isMobile) setActiveTab('scripture');
  }, [isMobile]);

  if (!category) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-2xl font-serif font-bold">Category not found</h2>
        <Link href="/" className="mt-4 inline-flex items-center text-primary hover:underline">
          <ArrowLeft className="mr-2 h-4 w-4" /> Return to Library
        </Link>
      </div>
    );
  }

  // ── Scripture Evidence panel ────────────────────────────────────────────────
  const ScripturePanel = (
    <div className="max-w-full pb-20">
      <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors mb-8 group font-serif tracking-wide text-sm uppercase">
        <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to Library
      </Link>

      <header className="mb-12 text-center">
        <span className="inline-block px-3 py-1 rounded-full border border-primary/20 text-primary font-serif tracking-widest text-xs font-bold uppercase mb-4">
          {category.group}
        </span>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-foreground mb-6 leading-tight">
          {category.name}
        </h1>
        <OrnamentalDivider />
      </header>

      {category.verses.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-serif font-bold mb-6 text-foreground border-b border-border pb-2">
            Scriptural Evidence
          </h2>
          <div className="space-y-2">
            {category.verses.map((verse, idx) => (
              <VerseRow key={idx} verse={verse} onOpenBible={handleOpenBible} />
            ))}
          </div>
        </section>
      )}

      {category.sections && category.sections.map((section, sIdx) => (
        <details key={sIdx} className="mb-6 group" open>
          <summary className="flex items-center justify-between cursor-pointer list-none text-xl font-serif font-bold text-foreground/90 border-b border-border/50 pb-2 hover:text-primary transition-colors">
            {section.title}
            <ChevronDown className="h-5 w-5 transition-transform group-open:rotate-180 text-muted-foreground" />
          </summary>
          <div className="space-y-2 pt-6 animate-in slide-in-from-top-2 fade-in duration-300">
            {section.verses.map((verse, idx) => (
              <VerseRow key={idx} verse={verse} onOpenBible={handleOpenBible} />
            ))}
          </div>
        </details>
      ))}

      {category.fatherQuotes && category.fatherQuotes.length > 0 && (
        <>
          <OrnamentalDivider className="my-16" />
          <section className="mb-12">
            <h2 className="text-2xl font-serif font-bold mb-8 text-foreground text-center">
              Wisdom of the Fathers
            </h2>
            <div className="space-y-8">
              {category.fatherQuotes.map((quote, idx) => (
                <FatherQuote key={idx} quote={quote} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );

  // ── Shared BibleReader props (all from useBible) ───────────────────────────
  const bibleReaderProps = {
    manifest: bible.manifest,
    crossRefIndex: bible.crossRefIndex,
    position: bible.position,
    book: bible.book,
    currentChapter: bible.currentChapter,
    loading: bible.loading,
    error: bible.error,
    navigateTo: bible.navigateTo,
    navigateToPosition: bible.navigateToPosition,
    goToChapter: bible.goToChapter,
  };

  // ── Desktop: side-by-side split ─────────────────────────────────────────
  if (!isMobile) {
    return (
      <div className="relative animate-in slide-in-from-right-8 fade-in duration-500">
        {/* Open Bible FAB when reader is closed */}
        {!bibleOpen && (
          <button
            onClick={() => setBibleOpen(true)}
            className="fixed right-6 bottom-6 z-40 flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-4 py-2.5 shadow-lg hover:bg-primary/90 active:scale-95 transition-all font-serif text-sm font-medium"
            aria-label="Open Bible reader"
          >
            <BookOpen className="h-4 w-4" />
            Open Bible
          </button>
        )}

        <div className={cn(
          "grid gap-6 transition-[grid-template-columns] duration-500 ease-in-out",
          bibleOpen ? "grid-cols-[1fr_minmax(340px,42%)]" : "grid-cols-1"
        )}>
          {/* Scripture panel */}
          <div className="min-w-0">
            {ScripturePanel}
          </div>

          {/* Bible reader panel — sticky, fills viewport height */}
          {bibleOpen && (
            <div className="sticky top-24 h-[calc(100vh-7rem)] animate-in slide-in-from-right-4 fade-in duration-300">
              <BibleReader
                {...bibleReaderProps}
                onClose={handleCloseBible}
                className="h-full"
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Mobile: tabs ────────────────────────────────────────────────────────
  return (
    <div className="animate-in slide-in-from-right-8 fade-in duration-500">
      {/* Tab bar */}
      <div className="flex border-b border-border mb-6 sticky top-20 bg-background z-30">
        <button
          onClick={() => setActiveTab('scripture')}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-3 text-sm font-serif font-medium border-b-2 transition-colors",
            activeTab === 'scripture'
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          <BookText className="h-4 w-4" />
          Scriptural Evidence
        </button>
        <button
          onClick={() => setActiveTab('bible')}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-3 text-sm font-serif font-medium border-b-2 transition-colors",
            activeTab === 'bible'
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          <BookOpen className="h-4 w-4" />
          Bible
        </button>
      </div>

      {activeTab === 'scripture' && ScripturePanel}

      {activeTab === 'bible' && (
        <div className="h-[calc(100vh-12rem)]">
          <BibleReader
            {...bibleReaderProps}
            className="h-full"
          />
        </div>
      )}
    </div>
  );
}
