---
name: Bible reader cross-reference feature
description: Architecture decisions for the Douay-Rheims Bible tab added to the Scripture & Patristics Library CategoryDetail page.
---

# Bible Reader Architecture

## How the Bible data is stored
- 73 individual JSON files in `artifacts/scripture-library/public/bible/{slug}.json` (e.g. `matthew.json`)
- A manifest at `public/bible-manifest.json` listing all books with slug, name, abbrevs, chapter count
- Files are fetched lazily via `fetch(${BASE_URL}bible/{slug}.json)` — NOT imported statically
- The extraction script lives at `.agents/scripts/extract_bible_v2.py` (uses PyMuPDF, uv run)
- TOC page numbers + BASE_OFFSET=36 maps printed page → PDF 0-based page index

## Cross-reference index timing bug (fixed)
`buildCrossRefIndex` calls `parseCitation` which needs `registerManifest` to have been called first.
**Why:** `drNameToSlug()` returns null until the manifest lookup table is populated.
**Fix:** `useBible` loads manifest → calls `registerManifest(m)` → THEN builds cross-ref index as state.
Do NOT build the cross-ref index in a `useMemo([])` or before manifest loads.

## Multi-citation parsing
Library citations include compound forms: "Jn 14:16, 26", "1 Tim 3:1, 8; 5:17".
- `parseCitation(raw)` — single atomic citation only
- `parsePrimaryCitation(raw)` — first citation only (for navigation on badge click)  
- `parseAllCitations(raw)` — splits on ; then , inheriting book/chapter context (for cross-ref indexing)
**Why:** `buildCrossRefIndex` must use `parseAllCitations` to index all verse refs, not just the first.

## Race condition in book loading
Rapid book changes can cause old fetch to overwrite newer state.
**Fix:** cleanup function in useEffect sets `cancelled = true`; fetch `.then()` checks before setting state.

## Layout
- Desktop: CSS grid `grid-cols-[1fr_minmax(340px,42%)]` side-by-side; Bible panel is `sticky top-24 h-[calc(100vh-7rem)]`
- Mobile: two tabs (Scriptural Evidence / Bible) using `useIsMobile()` hook
- `useBible()` is called once in `CategoryDetail` and all its return values are passed down as props to `BibleReader` — no prop drilling through context, no duplicate fetches.
- Highlighted verse → click → popover shows library categories with links back to `/category/{id}`
