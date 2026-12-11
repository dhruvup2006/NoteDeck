# NoteDeck

**Paste a lecture. Get flashcards you'll remember.**

NoteDeck is a full-stack study and active-recall platform built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **Zod**, and the **Google Gemini API (`@google/genai`)**. It turns **YouTube video lectures**, **web articles**, or **raw lecture notes** into 3D flip-card study decks and timed 6-question practice quizzes.

---

## Features

- **Three Input Sources**
  - **YouTube Link**: Extracts captions from `youtube.com/watch?v=`, `youtu.be/`, and `youtube.com/shorts/` URLs (and `embed`/`live` links) using `youtube-transcript`, with clear error feedback when captions are disabled.
  - **Article URL**: Fetches public `http://` / `https://` web pages and extracts clean main-body text with `@mozilla/readability` + `linkedom`, stripping navigation, scripts, footers, ads, and sidebars.
  - **Paste Notes**: Accepts raw lecture notes (minimum 50 characters) and includes a one-click **Try sample lecture** preset.
- **Smart Long-Lecture Chunking**: Inputs over 15,000 characters are automatically sampled evenly across the beginning, middle, and end (`smartChunkText`) so long lectures stay covered within token limits.
- **Configurable Study Decks**: Choose **8**, **12**, or **16** flashcards and difficulty (**Core Concepts**, **Exam Prep**, or **Deep Dive**).
- **3D Flashcard Engine & Spaced-Repetition Queue**:
  - `400ms` CSS 3D Y-axis flip cards (`Fraunces` prompts on surface, answers on accent-tint with a 3px accent-bordered real-world example).
  - Semantic recall buttons: **Still learning (`<10 min`)** re-inserts the card 2 positions later in the active session queue; **Good (`3 days`)** advances; **Mastered (`7 days`)** saves mastery progress to `localStorage`.
  - Keyboard shortcuts (`Space` flip, `←`/`→` navigate, `1`/`2`/`3` rate) documented in a `"?"` popover.
- **Timed 6-Question Practice Quiz**:
  - Live timer and progress bar, immediate semantic correct/incorrect option feedback, explanation reveal, missed-question breakdown, and **Review missed concepts** filtering back into flashcards.
- **Local Deck Library & Anki Export**:
  - Decks, mastery progress, quiz scores, and last-studied timestamps are persisted in browser `localStorage` (`notedeck_ai_decks_v1`) with **Anki CSV** and **JSON** export and a two-step hover/focus delete confirmation.
- **Warm Editorial Theme & Pen-Sketch Doodles**:
  - Automatic Light (`#FBF7F2` / `#FFFFFF` / `#C2562F`) and Dark (`#171310` / `#211B17` / `#E8845F`) modes plus a header theme switcher (`notedeck_theme`), `Fraunces` headings, `Inter` UI text, and reusable hand-drawn SVG doodles in `src/components/doodles/` with `prefers-reduced-motion` support.

---

## How the App Works

### 1. Routes & User Flow

| Route | Purpose |
|---|---|
| `/` | Hero landing page introducing NoteDeck with a desktop desk flat-lay doodle composition, a primary **Make my first deck** CTA, and a **View saved decks** link. |
| `/generate` | Main creation and library workspace containing `InputHub` (source tabs, size/difficulty controls, loading hourglass), a wavy divider, `SavedDecksGrid`, and a collapsible **How it works** disclosure. |
| `/study/[deckId]` | Interactive study workspace loaded from `localStorage` with mode tabs for **Flashcards**, **Quiz**, and **All cards**, plus a **Summary** popover and **Export CSV** button. |
| `/api/generate` | Server-side `POST` endpoint that validates input, extracts source text, calls Gemini with a strict JSON schema, and validates output with Zod. |

### 2. Generation Pipeline (`/api/generate`)

1. **Request Validation**: `GenerateRequestSchema` validates `{ sourceType, content, cardCount, difficulty }`.
2. **Source Extraction (`src/lib/extractors.ts`)**:
   - `youtube` → `extractYouTubeTranscript()` parses the 11-character video ID, fetches captions, decodes HTML entities, and normalizes whitespace.
   - `article` → `extractArticleText()` validates public HTTP(S) URLs (blocking localhost/private IPs), fetches HTML with a 15s timeout, strips non-content elements, and parses readable text via `Readability`.
   - `text` → normalizes whitespace and enforces a 50-character minimum.
   - All extracted text is capped/sampled at 15,000 characters via `smartChunkText()`.
3. **Structured Gemini Call (`src/app/api/generate/route.ts`)**:
   - Calls `@google/genai` (`gemini-3.5-flash-lite` by default, configurable via `GEMINI_MODEL`, with automatic fallback on `404`) using `responseMimeType: "application/json"` and `GEMINI_RESPONSE_SCHEMA`.
   - Normalizes card IDs / initial `masteryLevel: "new"` and validates the payload against `GeneratedDeckPayloadSchema` (title, 2-sentence summary, requested flashcards, and 6 four-option quiz questions) before returning `200 OK`.
4. **Client Persistence (`src/lib/storage.ts`)**:
   - The client wraps the validated payload in a `StudyDeck` object, saves it to `localStorage` under `notedeck_ai_decks_v1`, emits a `notedeck-decks-updated` event so the navbar counter updates live, and navigates to `/study/[deckId]`.

### 3. Study & Quiz Mechanics

- **Flashcards (`src/components/FlashcardDeck.tsx`)**: Maintains an in-session queue of card IDs. Rating **Still learning** updates the card to `"learning"` in `localStorage` and re-queues it 2 positions later (`currentIndex + 3`) for immediate reinforcement.
- **Quiz Engine (`src/components/QuizEngine.tsx`)**: Tracks elapsed seconds, locks each answer on click, highlights correct (`#5FCB8F` on `#16301F`) vs. incorrect (`#F27C73` on `#3A1C1A`) choices, reveals the explanation, records `lastQuizScore` and `lastStudiedAt`, and matches missed questions to weak flashcards by keyword overlap for **Review missed concepts**.

---

## API Reference

### `POST /api/generate`

**Request Body (`application/json`)**

```json
{
  "sourceType": "youtube | article | text",
  "content": "https://www.youtube.com/watch?v=... or https://... or raw notes",
  "cardCount": 12,
  "difficulty": "beginner | intermediate | advanced"
}
```

**Success Response (`200 OK`)**

```json
{
  "title": "Distributed Systems & Consensus",
  "summary": "Two-sentence overview of the source material.",
  "flashcards": [
    {
      "id": "fc-1",
      "front": "Question or active-recall prompt",
      "back": "Concise answer",
      "example": "Real-world analogy or example",
      "tag": "CAP Theorem",
      "masteryLevel": "new"
    }
  ],
  "quiz": [
    {
      "id": "q-1",
      "question": "Multiple-choice question",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Why Option A is correct."
    }
  ]
}
```

**Error Responses**: Returns `{ "error": "..." }` with status `400` (invalid input, private URL, missing captions, or short text), `429` (Gemini quota/rate limit), `500` (missing or invalid `GEMINI_API_KEY`), or `502` (malformed/invalid model output).

---

## Color Palette & Typography

| Role | Light | Dark |
|---|---|---|
| Background | `#FBF7F2` | `#171310` |
| Surface | `#FFFFFF` | `#211B17` |
| Border | `#EADFD2` | `#352C25` |
| Text primary | `#2A211B` | `#F5EEE6` |
| Text secondary | `#6B5D52` | `#B3A598` |
| Accent | `#C2562F` | `#E8845F` |
| Accent hover | `#A04624` | `#F0A082` |
| Accent tint | `#FAE9E1` | `#3A2218` |

- **Headings**: `Fraunces` (weights 500–600)
- **UI & Body**: `Inter` (15–16px body, 13px minimum UI text)
- **Doodles**: Single-line SVG sketches (`2px` stroke, round caps/joins, `non-scaling-stroke`, subtle `feTurbulence`/`feDisplacementMap` wobble filter `#doodle-wobble`, `aria-hidden="true"`, `pointer-events-none`)

---

## Project Structure

```text
flashcard/
├── .env.example
├── .env.local
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
├── tsconfig.json
└── src/
    ├── app/
    │   ├── api/generate/route.ts       # POST endpoint: extraction + Gemini + Zod
    │   ├── generate/page.tsx           # Generator & saved decks workspace
    │   ├── study/[deckId]/page.tsx     # Interactive study workspace
    │   ├── globals.css                 # Theme tokens, card/button styles, 3D flip & doodle animations
    │   ├── layout.tsx                  # Root layout, fonts, DoodleDefs, Navbar, footer
    │   └── page.tsx                    # Hero landing page with desk flat-lay doodles
    ├── components/
    │   ├── doodles/
    │   │   ├── DoodleDefs.tsx          # Shared #doodle-wobble SVG filter
    │   │   ├── books.tsx               # BookStack, OpenBook, BookmarkRibbon, StickyNote, Highlighter
    │   │   ├── extras.tsx              # DashedArrow, Star, WavyUnderline, WavyDivider, CrossMark, HandCircle
    │   │   ├── stationery.tsx          # Pencil, FountainPen, Ruler, Paperclip, Scissors, Binder
    │   │   ├── timers.tsx              # Hourglass, PocketWatch, DeskAlarmClock, Stopwatch
    │   │   └── index.ts
    │   ├── FlashcardDeck.tsx           # 3D flip-card deck, semantic ratings, shortcuts popover
    │   ├── HeroDoodleComposition.tsx   # Desktop flat-lay & mobile hero doodle layout
    │   ├── InputHub.tsx                # Source tabs, sample lecture, deck config, loading state
    │   ├── Navbar.tsx                  # Wordmark, theme toggle, Saved Decks count, New Deck link
    │   ├── PageMarginDoodles.tsx       # Wide-screen (>1280px) margin doodles
    │   ├── QuizEngine.tsx              # Timed 6-question MCQ engine & score breakdown
    │   └── SavedDecksGrid.tsx          # Local decks grid, mastery bar, confirm delete, CSV/JSON export
    ├── lib/
    │   ├── extractors.ts               # YouTube transcript, Readability parser, smartChunkText
    │   ├── schema.ts                   # Zod schemas for requests, cards, quizzes, and decks
    │   └── storage.ts                  # Typed localStorage CRUD & Anki CSV / JSON export
    └── types/
        └── index.ts                    # TypeScript types inferred from Zod schemas
```

---

## Local Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env.local` and add your Google Gemini API key:

   ```env
   GEMINI_API_KEY=your_key_here
   ```

   Optional: override the Gemini model in `.env.local` with `GEMINI_MODEL` (defaults to `gemini-3.5-flash-lite`).

3. **Run the development server**

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` in your browser.

4. **Type-check and build for production**

   ```bash
   npx tsc --noEmit
   npm run build
   npm run start
   ```
