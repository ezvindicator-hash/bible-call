# Scripture & Patristics Library

A medieval-inspired Catholic apologetics reference app displaying Bible verses and Church Father quotes organized by category, with intelligent search and dark/light themes.

## Run & Operate

- `pnpm --filter @workspace/scripture-library run dev` — run the frontend (port assigned by workflow)
- `pnpm run typecheck` — full typecheck across all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- React + Vite (static frontend, no backend needed)
- Data: static JSON at `artifacts/scripture-library/src/data/verses.json`
- Fonts: Cinzel Decorative (headings), EB Garamond (body) via Google Fonts
- Theme: next-themes with OS auto-detection + manual toggle
- Search: custom client-side fuzzy search with Bible book abbreviation expansion

## Where things live

- `artifacts/scripture-library/src/data/verses.json` — all Bible verses and Church Father quotes, organized by category and group
- `artifacts/scripture-library/src/components/` — all UI components (CategoryCard, VerseRow, FatherQuote, SearchBar, ThemeToggle, OrnamentalDivider, etc.)
- `artifacts/scripture-library/src/index.css` — CSS variables for light (parchment) and dark (scriptorium) themes

## Architecture decisions

- Fully static frontend — no backend or database needed; all data lives in a JSON file
- 49 categories organized across 10 thematic groups (Ecclesiology, Sacraments, Mariology, etc.)
- Objection verses (isObjVerse: true) are visually marked with a distinct badge and tooltip
- Church Father quotes rendered as styled blockquotes, visually distinct from Bible verse rows
- Sections field (used in "Have You Been Saved?") renders as expandable sub-sections in category detail

## Product

A single-page app with:
1. **Browse view** — category grid organized by thematic group, with group sidebar filter
2. **Category detail** — verse list + Church Father quotes panel
3. **Search** — fuzzy client-side search across category names, groups, references, and verse text; expands Bible abbreviations (Mt → Matthew, etc.)

## User preferences

_Populate as you build._

## Gotchas

- ThemeToggle uses `hidden dark:block` / `block dark:hidden` — do not add conflicting scale transforms
- `sections` field is optional (only "Have You Been Saved?" uses it); all rendering code handles its absence

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
