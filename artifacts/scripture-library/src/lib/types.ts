export interface Verse {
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
