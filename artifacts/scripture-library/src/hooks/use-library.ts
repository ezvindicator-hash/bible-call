import { useState, useMemo } from 'react';
import rawData from '../data/verses.json';
import { Category } from '../lib/types';

const data = rawData as { categories: Category[] };

// Extract unique groups if not provided
const groups = Array.from(new Set(data.categories.map(c => c.group)));

const BIBLE_BOOKS: Record<string, string[]> = {
  'Matthew': ['Mt', 'Matt'],
  'Mark': ['Mk', 'Mrk'],
  'Luke': ['Lk'],
  'John': ['Jn', 'Jhn'],
  'Acts': ['Acts'],
  'Romans': ['Rom'],
  'Corinthians': ['1 Cor', '2 Cor'],
  'Galatians': ['Gal'],
  'Ephesians': ['Eph'],
  'Philippians': ['Phil'],
  'Colossians': ['Col'],
  'Thessalonians': ['1 Thess', '2 Thess'],
  'Timothy': ['1 Tim', '2 Tim'],
  'Titus': ['Tit'],
  'Philemon': ['Phlm'],
  'Hebrews': ['Heb'],
  'James': ['Jas', 'Jam'],
  'Peter': ['1 Pet', '2 Pet'],
  'Revelation': ['Rev'],
  'Genesis': ['Gen'],
  'Exodus': ['Ex', 'Exod'],
  'Psalms': ['Ps', 'Psa'],
  'Proverbs': ['Prov'],
  'Isaiah': ['Is', 'Isa'],
  'Daniel': ['Dan'],
  // Add more as needed
};

function expandSearchTerm(term: string): string[] {
  const lowerTerm = term.toLowerCase();
  for (const [book, abbreviations] of Object.entries(BIBLE_BOOKS)) {
    if (book.toLowerCase().includes(lowerTerm)) {
      return [term, book, ...abbreviations];
    }
  }
  return [term];
}

interface SearchResult {
  category: Category;
  score: number;
}

export function useLibrary() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) {
      if (selectedGroup) {
        return data.categories.filter(c => c.group === selectedGroup);
      }
      return data.categories;
    }

    const rawTerms = searchQuery.toLowerCase().split(/\s+/).filter(Boolean);
    const terms = rawTerms.flatMap(expandSearchTerm).map(t => t.toLowerCase());

    const scored: SearchResult[] = data.categories.map(cat => {
      let score = 0;
      const catName = cat.name.toLowerCase();
      const catGroup = cat.group.toLowerCase();

      for (const term of terms) {
        if (catName.includes(term)) score += 10;
        if (catGroup.includes(term)) score += 5;
      }

      const allVerses = [...cat.verses, ...(cat.sections?.flatMap(s => s.verses) || [])];
      for (const verse of allVerses) {
        const ref = verse.reference.toLowerCase();
        const text = verse.text.toLowerCase();
        
        for (const term of terms) {
          if (ref.includes(term)) score += 5;
          if (text.includes(term)) score += 2;
        }
      }

      return { category: cat, score };
    }).filter(res => res.score > 0);

    scored.sort((a, b) => b.score - a.score);

    let results = scored.map(s => s.category);
    if (selectedGroup) {
      results = results.filter(c => c.group === selectedGroup);
    }

    return results;
  }, [searchQuery, selectedGroup]);

  return {
    categories: filteredCategories,
    groups,
    searchQuery,
    setSearchQuery,
    selectedGroup,
    setSelectedGroup,
    allCategories: data.categories
  };
}

export function useCategory(id: string) {
  return useMemo(() => data.categories.find(c => c.id === id), [id]);
}
