"""
Extract Douay-Rheims Bible from PDF into structured JSON.
Format: { books: [ { name, abbrev, chapters: [ { chapter, verses: [ { verse, text } ] } ] } ] }
"""
import fitz
import re
import json
import sys

PDF_PATH = "attached_assets/douayrheimsbible_1783438696075.pdf"
OUT_PATH = "artifacts/scripture-library/src/data/bible.json"

# Canonical DR book names with abbreviations
BOOK_ABBREVS = {
    "Genesis": ["Gen", "Gn"],
    "Exodus": ["Ex", "Exod"],
    "Leviticus": ["Lev", "Lv"],
    "Numbers": ["Num", "Nm"],
    "Deuteronomy": ["Deut", "Dt"],
    "Josue": ["Jos", "Josh"],
    "Judges": ["Judg", "Jgs"],
    "Ruth": ["Ruth", "Ru"],
    "1 Kings": ["1 Kgs", "1 Sam"],
    "2 Kings": ["2 Kgs", "2 Sam"],
    "3 Kings": ["3 Kgs", "1 Kgs"],
    "4 Kings": ["4 Kgs", "2 Kgs"],
    "1 Paralipomenon": ["1 Par", "1 Chr"],
    "2 Paralipomenon": ["2 Par", "2 Chr"],
    "1 Esdras": ["1 Esd", "Ezra"],
    "2 Esdras": ["2 Esd", "Neh"],
    "Tobias": ["Tob", "Tb"],
    "Judith": ["Jdt", "Jth"],
    "Esther": ["Est", "Esth"],
    "Job": ["Job", "Jb"],
    "Psalms": ["Ps", "Pss"],
    "Proverbs": ["Prov", "Prv"],
    "Ecclesiastes": ["Eccles", "Qoh"],
    "Canticle of Canticles": ["Cant", "Song", "SS"],
    "Wisdom": ["Wis", "Ws"],
    "Ecclesiasticus": ["Ecclus", "Sir"],
    "Isaias": ["Is", "Isa"],
    "Jeremias": ["Jer"],
    "Lamentations": ["Lam"],
    "Baruch": ["Bar"],
    "Ezechiel": ["Ezech", "Ez", "Ezek"],
    "Daniel": ["Dan", "Dn"],
    "Osee": ["Os", "Hos"],
    "Joel": ["Joel", "Jl"],
    "Amos": ["Amos", "Am"],
    "Abdias": ["Abd", "Ob"],
    "Jonas": ["Jon", "Jonah"],
    "Micheas": ["Mich", "Mi"],
    "Nahum": ["Nah", "Na"],
    "Habacuc": ["Hab"],
    "Sophonias": ["Soph", "Zeph"],
    "Aggeus": ["Agg", "Hag"],
    "Zacharias": ["Zach", "Zec"],
    "Malachias": ["Mal"],
    "1 Machabees": ["1 Mach", "1 Mac"],
    "2 Machabees": ["2 Mach", "2 Mac"],
    "Matthew": ["Mt", "Matt"],
    "Mark": ["Mk", "Mrk"],
    "Luke": ["Lk"],
    "John": ["Jn", "Jhn"],
    "Acts": ["Acts", "Act"],
    "Romans": ["Rom"],
    "1 Corinthians": ["1 Cor"],
    "2 Corinthians": ["2 Cor"],
    "Galatians": ["Gal"],
    "Ephesians": ["Eph"],
    "Philippians": ["Phil"],
    "Colossians": ["Col"],
    "1 Thessalonians": ["1 Thess"],
    "2 Thessalonians": ["2 Thess"],
    "1 Timothy": ["1 Tim"],
    "2 Timothy": ["2 Tim"],
    "Titus": ["Tit"],
    "Philemon": ["Phlm"],
    "Hebrews": ["Heb"],
    "James": ["Jas", "Jam"],
    "1 Peter": ["1 Pet"],
    "2 Peter": ["2 Pet"],
    "1 John": ["1 Jn"],
    "2 John": ["2 Jn"],
    "3 John": ["3 Jn"],
    "Jude": ["Jude", "Jud"],
    "Apocalypse": ["Apoc", "Rev"],
}

# Patterns that indicate a new book starting in the text
# DR uses "The Book of X", "The Gospel According to X", etc.
BOOK_HEADER_PATTERNS = [
    r"^The Book of (.+)$",
    r"^The (?:First |Second |Third |Fourth )?Book of (.+)$",
    r"^The (?:First |Second |Third |Fourth )?(?:Epistle|Letter) (?:of|to) (.+)$",
    r"^The Gospel (?:According to|of) (.+)$",
    r"^The Acts of the Apostles$",
    r"^The Apocalypse of Saint John the Apostle$",
    r"^The Lamentations of Jeremias$",
    r"^The Prophecy of (.+)$",
    r"^The Canticle of Canticles$",
    r"^The Book of Psalms$",
]

def normalize_book_name(raw_name):
    """Map raw PDF book header to canonical DR name."""
    raw = raw_name.strip()
    
    # Direct matches first
    if raw in BOOK_ABBREVS:
        return raw
    
    # Common patterns
    mappings = {
        "Genesis": "Genesis",
        "Exodus": "Exodus",
        "Leviticus": "Leviticus",
        "Numbers": "Numbers",
        "Deuteronomy": "Deuteronomy",
        "Josue": "Josue",
        "Judges": "Judges",
        "Ruth": "Ruth",
        "Job": "Job",
        "Psalms": "Psalms",
        "Proverbs": "Proverbs",
        "Ecclesiastes": "Ecclesiastes",
        "Canticles": "Canticle of Canticles",
        "Canticle of Canticles": "Canticle of Canticles",
        "Wisdom": "Wisdom",
        "Ecclesiasticus": "Ecclesiasticus",
        "Isaias": "Isaias",
        "Jeremias": "Jeremias",
        "Lamentations": "Lamentations",
        "Baruch": "Baruch",
        "Ezechiel": "Ezechiel",
        "Daniel": "Daniel",
        "Osee": "Osee",
        "Joel": "Joel",
        "Amos": "Amos",
        "Abdias": "Abdias",
        "Jonas": "Jonas",
        "Micheas": "Micheas",
        "Nahum": "Nahum",
        "Habacuc": "Habacuc",
        "Sophonias": "Sophonias",
        "Aggeus": "Aggeus",
        "Zacharias": "Zacharias",
        "Malachias": "Malachias",
        "Matthew": "Matthew",
        "Mark": "Mark",
        "Luke": "Luke",
        "John": "John",
        "Acts of the Apostles": "Acts",
        "Romans": "Romans",
        "Galatians": "Galatians",
        "Ephesians": "Ephesians",
        "Philippians": "Philippians",
        "Colossians": "Colossians",
        "Titus": "Titus",
        "Philemon": "Philemon",
        "Hebrews": "Hebrews",
        "James": "James",
        "Jude": "Jude",
        "John the Apostle": "Apocalypse",
    }
    
    for key, val in mappings.items():
        if key.lower() in raw.lower() or raw.lower() in key.lower():
            return val
    
    # Numbered books
    for prefix in ["1", "2", "3", "4"]:
        if raw.startswith(prefix + " ") or raw.startswith("First " if prefix == "1" else ("Second " if prefix == "2" else ("Third " if prefix == "3" else "Fourth "))):
            name_part = raw
            for word in ["First", "Second", "Third", "Fourth"]:
                num_map = {"First": "1", "Second": "2", "Third": "3", "Fourth": "4"}
                name_part = name_part.replace(word + " ", num_map[word] + " ")
            if name_part in BOOK_ABBREVS:
                return name_part
            # Try partial match
            for book in BOOK_ABBREVS:
                if name_part.lower() in book.lower() or book.lower() in name_part.lower():
                    return book
    
    return None


def extract_bible():
    print("Opening PDF...", flush=True)
    doc = fitz.open(PDF_PATH)
    print(f"Total pages: {doc.page_count}", flush=True)
    
    # Extract all text from all pages
    print("Extracting text from all pages...", flush=True)
    full_text = []
    for i in range(doc.page_count):
        if i % 200 == 0:
            print(f"  Page {i+1}/{doc.page_count}...", flush=True)
        page = doc[i]
        full_text.append(page.get_text())
    
    combined = "\n".join(full_text)
    
    # Save raw text for debugging
    with open(".agents/outputs/bible_raw.txt", "w", encoding="utf-8") as f:
        f.write(combined[:50000])  # First 50k chars for debugging
    
    print("Parsing Bible text...", flush=True)
    
    books = []
    current_book = None
    current_chapter = None
    current_verse_num = None
    current_verse_text = []
    
    def save_verse():
        nonlocal current_verse_text, current_verse_num
        if current_chapter is not None and current_verse_num is not None and current_verse_text:
            text = " ".join(current_verse_text).strip()
            text = re.sub(r'\s+', ' ', text)
            if text:
                current_chapter["verses"].append({
                    "verse": current_verse_num,
                    "text": text
                })
        current_verse_text = []
        current_verse_num = None
    
    def save_chapter():
        nonlocal current_chapter
        if current_book is not None and current_chapter is not None:
            if current_chapter["verses"]:  # only save non-empty chapters
                current_book["chapters"].append(current_chapter)
        current_chapter = None
    
    # We'll process line by line
    lines = combined.split('\n')
    
    # Skip TOC - find where content starts
    # Content starts when we see "Old Testament" followed by "The Book of Genesis"
    content_start = 0
    for i, line in enumerate(lines):
        if 'Old Testament' in line and i > 100:
            # Check nearby lines for Genesis
            for j in range(i, min(i+10, len(lines))):
                if 'Genesis' in lines[j]:
                    content_start = i
                    break
            if content_start > 0:
                break
    
    print(f"Content starts at line {content_start}", flush=True)
    
    # Known book header lines (from TOC scans)
    known_book_headers = set()
    # Pre-populate known book headers to help detection
    all_book_names_lower = {b.lower() for b in BOOK_ABBREVS.keys()}
    
    i = content_start
    while i < len(lines):
        line = lines[i].strip()
        
        # Skip empty lines
        if not line:
            i += 1
            continue
        
        # Detect book headers - look for "The Book of X", "Old Testament", etc.
        # Book intro pages have a specific structure
        is_book_header = False
        detected_book_name = None
        
        # Direct book name match (short lines that are exactly a book name)
        if line in BOOK_ABBREVS:
            detected_book_name = line
            is_book_header = True
        
        # "The Book of X" type headers
        elif re.match(r'^The (?:First |Second |Third |Fourth )?Book of (\w.+)$', line):
            m = re.match(r'^The (?:First |Second |Third |Fourth )?Book of (\w.+)$', line)
            raw = line.replace("The Book of ", "").replace("The First Book of ", "1 ").replace("The Second Book of ", "2 ").replace("The Third Book of ", "3 ").replace("The Fourth Book of ", "4 ")
            detected_book_name = normalize_book_name(raw)
            is_book_header = True
        
        elif line == "The Acts of the Apostles":
            detected_book_name = "Acts"
            is_book_header = True
        
        elif line == "The Apocalypse of Saint John the Apostle":
            detected_book_name = "Apocalypse"
            is_book_header = True
        
        elif line == "The Lamentations of Jeremias":
            detected_book_name = "Lamentations"
            is_book_header = True
        
        elif line == "The Canticle of Canticles":
            detected_book_name = "Canticle of Canticles"
            is_book_header = True
        
        elif re.match(r'^The Gospel (?:According to|of) (\w+)', line):
            m = re.match(r'^The Gospel (?:According to|of) (\w+)', line)
            detected_book_name = normalize_book_name(m.group(1))
            is_book_header = True
        
        elif re.match(r'^The (?:First |Second |Third )?(?:Epistle|Letter) (?:of|to) (\w.+)$', line):
            raw = line
            # Try to normalize
            for book in BOOK_ABBREVS:
                book_lower = book.lower()
                if book_lower in raw.lower():
                    detected_book_name = book
                    is_book_header = True
                    break
        
        elif re.match(r'^The Prophecy of (\w+)$', line):
            m = re.match(r'^The Prophecy of (\w+)$', line)
            detected_book_name = normalize_book_name(m.group(1))
            is_book_header = True
        
        elif line in ["Old Testament", "New Testament"]:
            i += 1
            continue
        
        if is_book_header and detected_book_name and detected_book_name in BOOK_ABBREVS:
            # Save current state
            save_verse()
            save_chapter()
            
            print(f"  Book: {detected_book_name}", flush=True)
            current_book = {
                "name": detected_book_name,
                "abbrevs": BOOK_ABBREVS[detected_book_name],
                "chapters": []
            }
            books.append(current_book)
            i += 1
            continue
        
        # Detect chapter heading: "Chapter N"
        m_chapter = re.match(r'^Chapter (\d+)$', line)
        if m_chapter and current_book is not None:
            save_verse()
            save_chapter()
            chapter_num = int(m_chapter.group(1))
            current_chapter = {"chapter": chapter_num, "verses": []}
            i += 1
            continue
        
        # Detect verse number: a standalone integer line
        m_verse = re.match(r'^(\d+)$', line)
        if m_verse and current_chapter is not None:
            verse_num = int(m_verse.group(1))
            # Reasonable verse number range
            if 1 <= verse_num <= 200:
                save_verse()
                current_verse_num = verse_num
                i += 1
                continue
        
        # Regular text - accumulate into current verse
        if current_verse_num is not None and current_chapter is not None:
            # Skip obvious non-verse lines (short header-like lines)
            if not (len(line) < 30 and re.match(r'^[A-Z][a-z]+ \d+$', line)):
                current_verse_text.append(line)
        
        i += 1
    
    # Save last items
    save_verse()
    save_chapter()
    
    print(f"\nExtracted {len(books)} books", flush=True)
    for b in books:
        total_verses = sum(len(ch["verses"]) for ch in b["chapters"])
        print(f"  {b['name']}: {len(b['chapters'])} chapters, {total_verses} verses", flush=True)
    
    output = {"books": books}
    
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(output, f, ensure_ascii=False, separators=(',', ':'))
    
    import os
    size_kb = os.path.getsize(OUT_PATH) / 1024
    print(f"\nOutput written to {OUT_PATH} ({size_kb:.0f} KB)", flush=True)
    print("Done!", flush=True)
    
    return books

books = extract_bible()
