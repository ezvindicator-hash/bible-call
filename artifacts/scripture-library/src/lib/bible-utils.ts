/**
 * Bible utilities: citation parsing, cross-reference index building.
 * The Douay-Rheims uses different book names (Isaias vs Isaiah, Josue vs Joshua, etc.)
 * We map common abbreviations used in the library verses.json to DR canonical names.
 */

export interface BibleVerse {
  verse: number;
  text: string;
}

export interface BibleChapter {
  chapter: number;
  verses: BibleVerse[];
}

export interface BibleBook {
  name: string;
  slug: string;
  abbrevs: string[];
  chapters: BibleChapter[];
}

export interface BookManifestEntry {
  name: string;
  slug: string;
  abbrevs: string[];
  chapters: number;
}

/** Parsed citation pointing to a specific book/chapter/verse(s) */
export interface ParsedCitation {
  bookName: string;   // canonical DR book name
  bookSlug: string;
  chapter: number;
  verseStart: number;
  verseEnd: number;   // same as verseStart for single verse
  raw: string;        // original citation string
}

// ────────────────────────────────────────────────────────────────
// Abbreviation → DR canonical name map
// Covers every abbreviation used across the library verses.json
// ────────────────────────────────────────────────────────────────
const ABBREV_TO_DR: Record<string, string> = {
  // Genesis
  Gen: "Genesis", Gn: "Genesis",
  // Exodus
  Ex: "Exodus", Exod: "Exodus",
  // Leviticus
  Lev: "Leviticus", Lv: "Leviticus",
  // Numbers
  Num: "Numbers", Nm: "Numbers",
  // Deuteronomy
  Deut: "Deuteronomy", Dt: "Deuteronomy",
  // Josue (Joshua)
  Jos: "Josue", Josh: "Josue",
  // Judges
  Judg: "Judges", Jgs: "Judges", Jg: "Judges",
  // Ruth
  Ruth: "Ruth", Ru: "Ruth",
  // 1 Kings (1 Samuel in Protestant)
  "1 Kgs": "1 Kings", "1 Sam": "1 Kings", "1Kgs": "1 Kings",
  // 2 Kings (2 Samuel in Protestant)
  "2 Kgs": "2 Kings", "2 Sam": "2 Kings", "2Kgs": "2 Kings",
  // 3 Kings (1 Kings Protestant)
  "3 Kgs": "3 Kings", "1 Kings": "3 Kings",
  // 4 Kings (2 Kings Protestant)
  "4 Kgs": "4 Kings", "2 Kings": "4 Kings",
  // 1 Paralipomenon (1 Chronicles)
  "1 Par": "1 Paralipomenon", "1 Chr": "1 Paralipomenon", "1 Chron": "1 Paralipomenon",
  // 2 Paralipomenon (2 Chronicles)
  "2 Par": "2 Paralipomenon", "2 Chr": "2 Paralipomenon", "2 Chron": "2 Paralipomenon",
  // 1 Esdras (Ezra)
  "1 Esd": "1 Esdras", Ezra: "1 Esdras",
  // 2 Esdras (Nehemiah)
  "2 Esd": "2 Esdras", Neh: "2 Esdras",
  // Esther
  Est: "Esther", Esth: "Esther",
  // Job
  Job: "Job", Jb: "Job",
  // Psalms – library uses Ps 22, Ps 110, etc.
  Ps: "Psalms", Pss: "Psalms", Psalm: "Psalms",
  // Proverbs
  Prov: "Proverbs", Prv: "Proverbs",
  // Ecclesiastes
  Eccles: "Ecclesiastes", Eccl: "Ecclesiastes", Qoh: "Ecclesiastes",
  // Canticle of Canticles
  Cant: "Canticle of Canticles", Song: "Canticle of Canticles", SS: "Canticle of Canticles",
  // Wisdom
  Wis: "Wisdom", Ws: "Wisdom",
  // Ecclesiasticus (Sirach)
  Ecclus: "Ecclesiasticus", Sir: "Ecclesiasticus",
  // Isaias (Isaiah)
  Is: "Isaias", Isa: "Isaias", Isaiah: "Isaias",
  // Jeremias (Jeremiah)
  Jer: "Jeremias",
  // Lamentations
  Lam: "Lamentations",
  // Baruch
  Bar: "Baruch",
  // Ezechiel (Ezekiel)
  Ezech: "Ezechiel", Ez: "Ezechiel", Ezek: "Ezechiel",
  // Daniel
  Dan: "Daniel", Dn: "Daniel",
  // Osee (Hosea)
  Os: "Osee", Hos: "Osee",
  // Joel
  Joel: "Joel", Jl: "Joel",
  // Amos
  Amos: "Amos", Am: "Amos",
  // Abdias (Obadiah)
  Abd: "Abdias", Ob: "Abdias",
  // Jonas (Jonah)
  Jon: "Jonas", Jonah: "Jonas",
  // Micheas (Micah)
  Mich: "Micheas", Mi: "Micheas",
  // Nahum
  Nah: "Nahum", Na: "Nahum",
  // Habacuc (Habakkuk)
  Hab: "Habacuc",
  // Sophonias (Zephaniah)
  Soph: "Sophonias", Zeph: "Sophonias",
  // Aggeus (Haggai)
  Agg: "Aggeus", Hag: "Aggeus",
  // Zacharias (Zechariah)
  Zach: "Zacharias", Zec: "Zacharias",
  // Malachias (Malachi)
  Mal: "Malachias",
  // Tobias (Tobit)
  Tob: "Tobias", Tb: "Tobias",
  // Judith
  Jdt: "Judith", Jth: "Judith",
  // 1 Machabees
  "1 Mach": "1 Machabees", "1 Mac": "1 Machabees", "1 Macc": "1 Machabees",
  // 2 Machabees
  "2 Mach": "2 Machabees", "2 Mac": "2 Machabees", "2 Macc": "2 Machabees",
  // New Testament
  Mt: "Matthew", Matt: "Matthew",
  Mk: "Mark", Mrk: "Mark",
  Lk: "Luke",
  Jn: "John", Jhn: "John",
  Acts: "Acts", Act: "Acts",
  Rom: "Romans",
  "1 Cor": "1 Corinthians",
  "2 Cor": "2 Corinthians",
  Gal: "Galatians",
  Eph: "Ephesians",
  Phil: "Philippians",
  Col: "Colossians",
  "1 Thess": "1 Thessalonians", "1 Thes": "1 Thessalonians",
  "2 Thess": "2 Thessalonians", "2 Thes": "2 Thessalonians",
  "1 Tim": "1 Timothy",
  "2 Tim": "2 Timothy",
  Tit: "Titus",
  Phlm: "Philemon", Philem: "Philemon",
  Heb: "Hebrews",
  Jas: "James", Jam: "James",
  "1 Pet": "1 Peter",
  "2 Pet": "2 Peter",
  "1 Jn": "1 John",
  "2 Jn": "2 John",
  "3 Jn": "3 John",
  Jude: "Jude", Jud: "Jude",
  Apoc: "Apocalypse", Rev: "Apocalypse",
};

// Build a manifest lookup: DR name → slug
let _manifestLookup: Record<string, string> | null = null;

export function registerManifest(books: BookManifestEntry[]) {
  _manifestLookup = {};
  for (const b of books) {
    _manifestLookup[b.name] = b.slug;
  }
}

export function drNameToSlug(drName: string): string | null {
  return _manifestLookup?.[drName] ?? null;
}

/**
 * Resolve an abbreviation to the canonical DR book name.
 * Tries exact match, prefix match, and common variant matching.
 */
export function resolveAbbrev(abbrev: string): string | null {
  if (!abbrev) return null;
  const trimmed = abbrev.trim();

  // Direct lookup
  if (ABBREV_TO_DR[trimmed]) return ABBREV_TO_DR[trimmed];

  // Try prefix-based (e.g. "1Cor" → "1 Cor")
  const spaced = trimmed.replace(/^(\d)([A-Za-z])/, '$1 $2');
  if (ABBREV_TO_DR[spaced]) return ABBREV_TO_DR[spaced];

  // Case-insensitive search
  const lower = trimmed.toLowerCase();
  for (const [key, val] of Object.entries(ABBREV_TO_DR)) {
    if (key.toLowerCase() === lower) return val;
  }

  return null;
}

/**
 * Parse a single atomic citation like "Mt 5:3", "1 Cor 13:1-3", "Ps 110:1".
 * Returns null if unparseable.
 */
export function parseCitation(raw: string): ParsedCitation | null {
  if (!raw?.trim()) return null;

  const pattern = /^(\d?\s*[A-Za-z]+(?:\s+[A-Za-z]+)*)\s+(\d+)(?::(\d+)(?:-(\d+))?)?$/;
  const m = raw.trim().match(pattern);
  if (!m) return null;

  const abbrevPart = m[1].trim();
  const chapter = parseInt(m[2], 10);
  const verseStart = m[3] ? parseInt(m[3], 10) : 1;
  const verseEnd = m[4] ? parseInt(m[4], 10) : verseStart;

  const drName = resolveAbbrev(abbrevPart);
  if (!drName) return null;

  const bookSlug = drNameToSlug(drName);
  if (!bookSlug) return null;

  return { bookName: drName, bookSlug, chapter, verseStart, verseEnd, raw };
}

/**
 * Parse the first (primary) citation from a potentially compound reference.
 * E.g. "Jn 14:16, 26" → parses "Jn 14:16"; "Lk 22:32, Jn 21:17" → parses "Lk 22:32".
 * Used for navigation when the user clicks a citation badge.
 */
export function parsePrimaryCitation(raw: string): ParsedCitation | null {
  if (!raw?.trim()) return null;
  // Take the part before the first comma or semicolon
  const primary = raw.split(/[,;]/)[0].trim();
  return parseCitation(primary);
}

/**
 * Split a compound reference into all atomic citations and return the parsed results.
 * Handles:
 *   "Jn 14:16, 26"          → [{Jn,14,16}, {Jn,14,26}]
 *   "Lk 22:32, Jn 21:17"    → [{Lk,22,32}, {Jn,21,17}]
 *   "1 Tim 3:1, 8; 5:17"    → [{1Tim,3,1}, {1Tim,3,8}, {1Tim,5,17}]
 *   "Mt 16:18-19"           → [{Mt,16,18..19}]
 */
export function parseAllCitations(raw: string): ParsedCitation[] {
  if (!raw?.trim()) return [];

  // Split on semicolons first to get major segments, then commas within each
  const results: ParsedCitation[] = [];
  const segments = raw.split(';');

  for (const seg of segments) {
    const parts = seg.split(',').map(s => s.trim()).filter(Boolean);
    let lastBook: string | null = null;
    let lastChapter: number | null = null;

    for (const part of parts) {
      // If the part looks like a full citation "Book ch:v[-v]" use it directly
      const full = parseCitation(part);
      if (full) {
        results.push(full);
        lastBook = full.bookName;
        lastChapter = full.chapter;
        continue;
      }

      // If the part is just a verse number (or range), inherit book+chapter
      const verseOnly = part.match(/^(\d+)(?:-(\d+))?$/);
      if (verseOnly && lastBook && lastChapter != null) {
        const vs = parseInt(verseOnly[1], 10);
        const ve = verseOnly[2] ? parseInt(verseOnly[2], 10) : vs;
        const slug = drNameToSlug(lastBook);
        if (slug) {
          results.push({ bookName: lastBook, bookSlug: slug, chapter: lastChapter, verseStart: vs, verseEnd: ve, raw: part });
        }
        continue;
      }

      // If it looks like "ch:v[-v]" with no book, inherit just the book
      const chvOnly = part.match(/^(\d+):(\d+)(?:-(\d+))?$/);
      if (chvOnly && lastBook) {
        const ch = parseInt(chvOnly[1], 10);
        const vs = parseInt(chvOnly[2], 10);
        const ve = chvOnly[3] ? parseInt(chvOnly[3], 10) : vs;
        const slug = drNameToSlug(lastBook);
        if (slug) {
          results.push({ bookName: lastBook, bookSlug: slug, chapter: ch, verseStart: vs, verseEnd: ve, raw: part });
          lastChapter = ch;
        }
      }
    }
  }

  return results;
}

/**
 * A single displayable token within a reference string: either a clickable
 * citation (resolved book/chapter/verse) or plain connecting text (", ", "; ", "(", ")", "ff", etc.)
 */
export interface CitationToken {
  type: 'citation' | 'text';
  text: string;      // the substring to display
  citation?: string;  // resolvable citation string, present only when type === 'citation'
}

/**
 * Tokenize a reference string into clickable citation spans and plain text,
 * so that every distinct scripture reference in a line — whether separated by
 * commas, semicolons, or nested in parentheses — can be clicked independently.
 *
 * Examples:
 *   "Jn 14:16, 26"              → [Jn 14:16][, ][26→Jn 14:26]
 *   "Col 4:3; 1 Thess 5:25"     → [Col 4:3][; ][1 Thess 5:25]
 *   "Gen 1:27-28 (Gn 9:1; 35:11)" → [Gen 1:27-28][ (][Gn 9:1][; ][35:11→Gn 35:11][)]
 */
export function tokenizeReference(raw: string): CitationToken[] {
  if (!raw?.trim()) return [{ type: 'text', text: raw ?? '' }];

  const tokens: CitationToken[] = [];
  // Try: full "Book ch:v[-v]" citation | bare "ch:v[-v]" | bare verse/verse-range
  const regex = /(\d?\s*[A-Za-z]+(?:\s+[A-Za-z]+)*\s+\d+(?::\d+(?:-\d+)?)?)|(\d+:\d+(?:-\d+)?)|(\d+(?:-\d+)?)/g;

  let lastIndex = 0;
  let lastBook: string | null = null;   // raw abbrev text, e.g. "Gn"
  let lastChapter: number | null = null;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', text: raw.slice(lastIndex, match.index) });
    }
    const chunk = match[0];
    lastIndex = match.index + chunk.length;

    const fullMatch = chunk.match(/^(\d?\s*[A-Za-z]+(?:\s+[A-Za-z]+)*)\s+(\d+)/);
    const chVMatch = chunk.match(/^(\d+):(\d+)/);
    const vOnlyMatch = chunk.match(/^(\d+)(?:-(\d+))?$/);

    if (fullMatch && parseCitation(chunk)) {
      lastBook = fullMatch[1].trim();
      lastChapter = parseInt(fullMatch[2], 10);
      tokens.push({ type: 'citation', text: chunk, citation: chunk });
    } else if (chVMatch && lastBook && parseCitation(`${lastBook} ${chunk}`)) {
      lastChapter = parseInt(chVMatch[1], 10);
      tokens.push({ type: 'citation', text: chunk, citation: `${lastBook} ${chunk}` });
    } else if (vOnlyMatch && lastBook && lastChapter != null && parseCitation(`${lastBook} ${lastChapter}:${chunk}`)) {
      tokens.push({ type: 'citation', text: chunk, citation: `${lastBook} ${lastChapter}:${chunk}` });
    } else {
      // Unresolvable — render as plain text
      tokens.push({ type: 'text', text: chunk });
    }
  }
  if (lastIndex < raw.length) {
    tokens.push({ type: 'text', text: raw.slice(lastIndex) });
  }
  return tokens;
}

/**
 * Build cross-reference index from verses.json categories.
 * Returns a map: "BookName:ch:v" → array of { categoryId, categoryName }
 */
export interface CrossRef {
  categoryId: string;
  categoryName: string;
}

export function buildCrossRefIndex(
  categories: Array<{ id: string; name: string; verses: Array<{ reference: string }>; sections?: Array<{ verses: Array<{ reference: string }> }> }>
): Record<string, CrossRef[]> {
  const index: Record<string, CrossRef[]> = {};

  function addRef(ref: string, catId: string, catName: string) {
    const allParsed = parseAllCitations(ref);
    for (const parsed of allParsed) {
      for (let v = parsed.verseStart; v <= parsed.verseEnd; v++) {
        const key = `${parsed.bookName}:${parsed.chapter}:${v}`;
        if (!index[key]) index[key] = [];
        // Avoid duplicates
        if (!index[key].some(x => x.categoryId === catId)) {
          index[key].push({ categoryId: catId, categoryName: catName });
        }
      }
    }
  }

  for (const cat of categories) {
    for (const v of cat.verses) addRef(v.reference, cat.id, cat.name);
    if (cat.sections) {
      for (const s of cat.sections) {
        for (const v of s.verses) addRef(v.reference, cat.id, cat.name);
      }
    }
  }

  return index;
}
