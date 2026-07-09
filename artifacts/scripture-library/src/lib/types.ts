export interface Verse {
  /** Raw reference string, may contain multiple citations, e.g. "Jn 14:16, 26" or "Gen 1:27-28 (Gn 9:1; 35:11)" */
  reference: string;
  text: string;
  isObjVerse?: boolean;
}

export interface FatherQuote {
  author: string;
  date: string;
  quote: string;
  source: string;
}

export interface CategorySection {
  title: string;
  verses: Verse[];
}

export interface Category {
  id: string;
  name: string;
  group: string;
  verses: Verse[];
  fatherQuotes: FatherQuote[];
  sections?: CategorySection[];
}

export interface VerseData {
  categories: Category[];
  groups?: string[];
}
