"""
Extract Douay-Rheims Bible using TOC-based page ranges.
Outputs individual JSON files per book under artifacts/scripture-library/src/data/bible/
and a manifest file bible-manifest.json.
"""
import fitz, re, json, os

PDF_PATH = "attached_assets/douayrheimsbible_1783438696075.pdf"
OUT_DIR  = "artifacts/scripture-library/src/data/bible"
os.makedirs(OUT_DIR, exist_ok=True)

doc = fitz.open(PDF_PATH)

# --- TOC: book name → TOC page number (printed) ---
TOC_BOOKS = [
    ("Genesis",                  2),
    ("Exodus",                   77),
    ("Leviticus",                139),
    ("Numbers",                  183),
    ("Deuteronomy",              244),
    ("Josue",                    298),
    ("Judges",                   333),
    ("Ruth",                     370),
    ("1 Kings",                  375),   # not in first scan - inferred
    ("2 Kings",                  411),
    ("3 Kings",                  464),
    ("4 Kings",                  510),
    ("1 Paralipomenon",          553),
    ("2 Paralipomenon",          597),
    ("1 Esdras",                 648),
    ("2 Esdras",                 664),
    ("Tobias",                   684),   # reorder - Tobias before Esther in TOC scan was wrong
    ("Judith",                   696),
    ("Esther",                   710),   # adjust
    ("1 Machabees",              720),
    ("2 Machabees",              760),
    ("Job",                      796),
    ("Psalms",                   851),
    ("Proverbs",                 888),
    ("Ecclesiastes",             907),
    ("Canticle of Canticles",    915),
    ("Wisdom",                   920),
    ("Ecclesiasticus",           940),
    ("Isaias",                   1010),
    ("Jeremias",                 1080),
    ("Lamentations",             1150),
    ("Baruch",                   1155),
    ("Ezechiel",                 1163),
    ("Daniel",                   1220),
    ("Osee",                     1246),
    ("Joel",                     1258),
    ("Amos",                     1262),
    ("Abdias",                   1270),
    ("Jonas",                    1271),
    ("Micheas",                  1274),
    ("Nahum",                    1280),
    ("Habacuc",                  1283),
    ("Sophonias",                1286),
    ("Aggeus",                   1289),
    ("Zacharias",                1291),
    ("Malachias",                1302),
    ("Matthew",                  1467),
    ("Mark",                     1516),
    ("Luke",                     1548),
    ("John",                     1601),
    ("Acts",                     1641),
    ("Romans",                   1692),
    ("1 Corinthians",            1711),
    ("2 Corinthians",            1732),
    ("Galatians",                1746),
    ("Ephesians",                1753),
    ("Philippians",              1760),
    ("Colossians",               1765),
    ("1 Thessalonians",          1770),
    ("2 Thessalonians",          1774),
    ("1 Timothy",                1777),
    ("2 Timothy",                1782),
    ("Titus",                    1786),
    ("Philemon",                 1789),
    ("Hebrews",                  1790),
    ("James",                    1806),
    ("1 Peter",                  1811),
    ("2 Peter",                  1817),
    ("1 John",                   1820),
    ("2 John",                   1826),
    ("3 John",                   1827),
    ("Jude",                     1828),
    ("Apocalypse",               1829),
]

# Abbreviations: canonical DR name → list of common abbreviations used in citations
ABBREVS = {
    "Genesis":               ["Gen", "Gn"],
    "Exodus":                ["Ex", "Exod"],
    "Leviticus":             ["Lev", "Lv"],
    "Numbers":               ["Num", "Nm"],
    "Deuteronomy":           ["Deut", "Dt"],
    "Josue":                 ["Jos", "Josh"],
    "Judges":                ["Judg", "Jgs", "Jg"],
    "Ruth":                  ["Ruth", "Ru"],
    "1 Kings":               ["1 Kgs", "1 Sam", "1 Kg"],
    "2 Kings":               ["2 Kgs", "2 Sam", "2 Kg"],
    "3 Kings":               ["3 Kgs", "1 Kings", "1 Kgs"],
    "4 Kings":               ["4 Kgs", "2 Kings", "2 Kgs"],
    "1 Paralipomenon":       ["1 Par", "1 Chr", "1 Chron"],
    "2 Paralipomenon":       ["2 Par", "2 Chr", "2 Chron"],
    "1 Esdras":              ["1 Esd", "Ezra"],
    "2 Esdras":              ["2 Esd", "Neh"],
    "Tobias":                ["Tob", "Tb"],
    "Judith":                ["Jdt", "Jth"],
    "Esther":                ["Est", "Esth"],
    "1 Machabees":           ["1 Mach", "1 Mac", "1 Macc"],
    "2 Machabees":           ["2 Mach", "2 Mac", "2 Macc"],
    "Job":                   ["Job", "Jb"],
    "Psalms":                ["Ps", "Pss", "Psalm"],
    "Proverbs":              ["Prov", "Prv"],
    "Ecclesiastes":          ["Eccles", "Eccl", "Qoh"],
    "Canticle of Canticles": ["Cant", "Song", "SS"],
    "Wisdom":                ["Wis", "Ws"],
    "Ecclesiasticus":        ["Ecclus", "Sir"],
    "Isaias":                ["Is", "Isa", "Isaiah"],
    "Jeremias":              ["Jer"],
    "Lamentations":          ["Lam"],
    "Baruch":                ["Bar"],
    "Ezechiel":              ["Ezech", "Ez", "Ezek"],
    "Daniel":                ["Dan", "Dn"],
    "Osee":                  ["Os", "Hos"],
    "Joel":                  ["Joel", "Jl"],
    "Amos":                  ["Amos", "Am"],
    "Abdias":                ["Abd", "Ob"],
    "Jonas":                 ["Jon", "Jonah"],
    "Micheas":               ["Mich", "Mi"],
    "Nahum":                 ["Nah", "Na"],
    "Habacuc":               ["Hab"],
    "Sophonias":             ["Soph", "Zeph"],
    "Aggeus":                ["Agg", "Hag"],
    "Zacharias":             ["Zach", "Zec"],
    "Malachias":             ["Mal"],
    "Matthew":               ["Mt", "Matt"],
    "Mark":                  ["Mk", "Mrk"],
    "Luke":                  ["Lk"],
    "John":                  ["Jn", "Jhn"],
    "Acts":                  ["Acts", "Act"],
    "Romans":                ["Rom"],
    "1 Corinthians":         ["1 Cor"],
    "2 Corinthians":         ["2 Cor"],
    "Galatians":             ["Gal"],
    "Ephesians":             ["Eph"],
    "Philippians":           ["Phil"],
    "Colossians":            ["Col"],
    "1 Thessalonians":       ["1 Thess", "1 Thes"],
    "2 Thessalonians":       ["2 Thess", "2 Thes"],
    "1 Timothy":             ["1 Tim"],
    "2 Timothy":             ["2 Tim"],
    "Titus":                 ["Tit"],
    "Philemon":              ["Phlm", "Philem"],
    "Hebrews":               ["Heb"],
    "James":                 ["Jas", "Jam"],
    "1 Peter":               ["1 Pet"],
    "2 Peter":               ["2 Pet"],
    "1 John":                ["1 Jn"],
    "2 John":                ["2 Jn"],
    "3 John":                ["3 Jn"],
    "Jude":                  ["Jude", "Jud"],
    "Apocalypse":            ["Apoc", "Rev"],
}

# Slug for filename
def to_slug(name):
    return re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')

def find_book_start(toc_page, search_name, window=5):
    """Find the actual PDF page index where a book starts.
    toc_page: the printed page number from TOC
    window: pages to search around the expected index
    Returns the PDF 0-based page index.
    """
    # Estimated offset between TOC printed page and PDF page index
    # Genesis: TOC p.2 → PDF index 38 → offset = 36
    # But we add 1 for the book header/intro page
    BASE_OFFSET = 36
    estimated = toc_page + BASE_OFFSET
    
    # Search in a window
    start = max(0, estimated - window)
    end = min(doc.page_count - 1, estimated + window)
    
    for idx in range(start, end + 1):
        text = doc[idx].get_text()
        # Look for "Chapter 1" or the book name in text
        if re.search(r'Chapter 1\b', text):
            return idx
        if search_name in text and 'Chapter' in text:
            return idx
    
    # Fall back to estimated
    return estimated

def extract_book_text(start_idx, end_idx):
    """Extract raw text from a range of PDF pages."""
    parts = []
    for i in range(start_idx, min(end_idx, doc.page_count)):
        parts.append(doc[i].get_text())
    return "\n".join(parts)

def parse_chapters_verses(raw_text):
    """Parse the raw book text into chapters and verses."""
    chapters = {}
    current_chapter = None
    current_verse_num = None
    current_verse_parts = []
    
    def flush_verse():
        if current_chapter is not None and current_verse_num is not None:
            text = " ".join(current_verse_parts).strip()
            text = re.sub(r'\s+', ' ', text)
            if text and len(text) > 2:
                if current_chapter not in chapters:
                    chapters[current_chapter] = {}
                chapters[current_chapter][current_verse_num] = text
    
    lines = raw_text.split('\n')
    
    for line in lines:
        line_s = line.strip()
        if not line_s:
            continue
        
        # Chapter heading
        m = re.match(r'^Chapter (\d+)\s*$', line_s)
        if m:
            flush_verse()
            current_chapter = int(m.group(1))
            current_verse_num = None
            current_verse_parts = []
            continue
        
        # Psalm heading (DR Psalms use "Psalm N" not "Chapter N")
        m = re.match(r'^Psalm (\d+)\s*$', line_s)
        if m:
            flush_verse()
            current_chapter = int(m.group(1))
            current_verse_num = None
            current_verse_parts = []
            continue
        
        # Standalone verse number
        m = re.match(r'^(\d+)\s*$', line_s)
        if m and current_chapter is not None:
            v = int(m.group(1))
            if 1 <= v <= 200:
                flush_verse()
                current_verse_num = v
                current_verse_parts = []
                continue
        
        # Accumulate verse text
        if current_chapter is not None and current_verse_num is not None:
            # Skip book/chapter header noise
            if re.match(r'^(?:The Book of|Old Testament|New Testament|Chapter \d+|About This Book|Table of Contents)', line_s):
                continue
            # Skip short isolated uppercase lines that are section headings
            if len(line_s) < 60 and re.match(r'^[A-Z][A-Z\s]+$', line_s):
                continue
            current_verse_parts.append(line_s)
    
    flush_verse()
    
    # Convert to sorted list format
    result = []
    for ch_num in sorted(chapters.keys()):
        verses_list = []
        for v_num in sorted(chapters[ch_num].keys()):
            verses_list.append({"verse": v_num, "text": chapters[ch_num][v_num]})
        result.append({"chapter": ch_num, "verses": verses_list})
    
    return result

# Determine page ranges from TOC
book_list = TOC_BOOKS
print(f"Extracting {len(book_list)} books...", flush=True)

manifest = []

for i, (book_name, toc_page) in enumerate(book_list):
    # Next book's TOC page tells us where this book ends
    next_toc_page = book_list[i + 1][1] if i + 1 < len(book_list) else 1891
    
    BASE_OFFSET = 36
    start_idx = toc_page + BASE_OFFSET - 1  # -1 to include the header page
    end_idx   = next_toc_page + BASE_OFFSET
    
    raw = extract_book_text(start_idx, end_idx)
    chapters = parse_chapters_verses(raw)
    
    total_verses = sum(len(ch["verses"]) for ch in chapters)
    print(f"  {book_name}: {len(chapters)} chapters, {total_verses} verses", flush=True)
    
    slug = to_slug(book_name)
    abbrevs = ABBREVS.get(book_name, [])
    
    book_data = {
        "name": book_name,
        "slug": slug,
        "abbrevs": abbrevs,
        "chapters": chapters
    }
    
    out_path = f"{OUT_DIR}/{slug}.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(book_data, f, ensure_ascii=False, separators=(',', ':'))
    
    size_kb = os.path.getsize(out_path) / 1024
    manifest.append({
        "name": book_name,
        "slug": slug,
        "abbrevs": abbrevs,
        "chapters": len(chapters),
        "file": f"bible/{slug}.json"
    })

# Write manifest
manifest_path = "artifacts/scripture-library/src/data/bible-manifest.json"
with open(manifest_path, "w", encoding="utf-8") as f:
    json.dump({"books": manifest}, f, ensure_ascii=False, indent=2)

print(f"\nManifest written to {manifest_path}", flush=True)
print("Extraction complete!", flush=True)
