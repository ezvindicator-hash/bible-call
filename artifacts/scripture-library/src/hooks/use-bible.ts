import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  BibleBook, BookManifestEntry,
  parsePrimaryCitation, parseAllCitations,
  buildCrossRefIndex, registerManifest, CrossRef
} from '../lib/bible-utils';
import rawData from '../data/verses.json';
import { Category } from '../lib/types';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

// ─── Manifest (module-level cache, but manifest registration is tracked in state) ───
let _manifestCache: BookManifestEntry[] | null = null;
async function loadManifest(): Promise<BookManifestEntry[]> {
  if (_manifestCache) return _manifestCache;
  const res = await fetch(`${BASE}/bible-manifest.json`);
  if (!res.ok) throw new Error('Failed to load bible-manifest.json');
  const data = await res.json() as { books: BookManifestEntry[] };
  _manifestCache = data.books;
  return _manifestCache;
}

// ─── Book cache ───────────────────────────────────────────────────────────────
const _bookCache: Record<string, BibleBook> = {};
async function loadBook(slug: string): Promise<BibleBook> {
  if (_bookCache[slug]) return _bookCache[slug];
  const res = await fetch(`${BASE}/bible/${slug}.json`);
  if (!res.ok) throw new Error(`Failed to load bible/${slug}.json`);
  const data = await res.json() as BibleBook;
  _bookCache[slug] = data;
  return data;
}

const categories = (rawData as { categories: Category[] }).categories;

// ─── Bible position ───────────────────────────────────────────────────────────
export interface BiblePosition {
  bookSlug: string;
  chapter: number;
  verse: number;
}

// ─── Main hook ────────────────────────────────────────────────────────────────
export function useBible() {
  const [manifest, setManifest] = useState<BookManifestEntry[] | null>(null);
  const [crossRefIndex, setCrossRefIndex] = useState<Record<string, CrossRef[]>>({});
  const [position, setPosition] = useState<BiblePosition | null>(null);
  const [book, setBook] = useState<BibleBook | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load manifest on mount; build cross-ref index after manifest is registered
  useEffect(() => {
    loadManifest().then(m => {
      registerManifest(m);   // register FIRST so parseCitation works
      setManifest(m);
      // Build cross-ref index now that abbreviations can be resolved
      const idx = buildCrossRefIndex(categories);
      setCrossRefIndex(idx);
    }).catch(e => setError(String(e)));
  }, []);

  // Load book when bookSlug changes — with cancellation to avoid races
  useEffect(() => {
    if (!position) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    loadBook(position.bookSlug)
      .then(b => {
        if (!cancelled) { setBook(b); setLoading(false); }
      })
      .catch(e => {
        if (!cancelled) { setError(String(e)); setLoading(false); }
      });
    return () => { cancelled = true; };
  }, [position?.bookSlug]);

  const navigateTo = useCallback((citation: string) => {
    if (!manifest) {
      // If manifest isn't loaded yet, load it then navigate
      loadManifest().then(m => {
        registerManifest(m);
        const parsed = parsePrimaryCitation(citation);
        if (parsed) setPosition({ bookSlug: parsed.bookSlug, chapter: parsed.chapter, verse: parsed.verseStart });
      });
      return;
    }
    const parsed = parsePrimaryCitation(citation);
    if (parsed) setPosition({ bookSlug: parsed.bookSlug, chapter: parsed.chapter, verse: parsed.verseStart });
  }, [manifest]);

  const navigateToPosition = useCallback((pos: BiblePosition) => {
    setPosition(pos);
  }, []);

  const goToChapter = useCallback((chapter: number) => {
    setPosition(prev => prev ? { ...prev, chapter, verse: 1 } : prev);
  }, []);

  const currentChapter = useMemo(() => {
    if (!book || !position) return null;
    return book.chapters.find(c => c.chapter === position.chapter) ?? null;
  }, [book, position]);

  return {
    manifest,
    crossRefIndex,
    position,
    book,
    currentChapter,
    loading,
    error,
    navigateTo,
    navigateToPosition,
    goToChapter,
  };
}
