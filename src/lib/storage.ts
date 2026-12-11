import { StudyDeckSchema } from "@/lib/schema";
import type { MasteryLevel, StudyDeck } from "@/types";

const STORAGE_KEY = "notedeck_ai_decks_v1";
const DECKS_EVENT = "notedeck-decks-updated";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function emitDecksChanged(): void {
  if (isBrowser()) {
    window.dispatchEvent(new CustomEvent(DECKS_EVENT));
  }
}

export function subscribeToDecks(callback: () => void): () => void {
  if (!isBrowser()) return () => {};
  const handler = () => callback();
  window.addEventListener(DECKS_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(DECKS_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function getDecks(): StudyDeck[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: StudyDeck[] = [];
    for (const item of parsed) {
      const result = StudyDeckSchema.safeParse(item);
      if (result.success) {
        valid.push(result.data);
      }
    }
    return valid;
  } catch {
    return [];
  }
}

function persistDecks(decks: StudyDeck[]): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(decks));
  emitDecksChanged();
}

export function getDeckById(deckId: string): StudyDeck | null {
  const decks = getDecks();
  return decks.find((deck) => deck.id === deckId) ?? null;
}

export function saveDeck(deck: StudyDeck): StudyDeck[] {
  const decks = getDecks();
  const filtered = decks.filter((existing) => existing.id !== deck.id);
  const next = [deck, ...filtered];
  persistDecks(next);
  return next;
}

export function updateCardMastery(
  deckId: string,
  cardId: string,
  masteryLevel: MasteryLevel
): StudyDeck | null {
  const decks = getDecks();
  let updatedDeck: StudyDeck | null = null;
  const now = new Date().toISOString();

  const next = decks.map((deck) => {
    if (deck.id !== deckId) return deck;
    const flashcards = deck.flashcards.map((card) =>
      card.id === cardId ? { ...card, masteryLevel } : card
    );
    updatedDeck = { ...deck, flashcards, updatedAt: now, lastStudiedAt: now };
    return updatedDeck;
  });

  if (updatedDeck) {
    persistDecks(next);
  }
  return updatedDeck;
}

export function updateDeckQuizScore(
  deckId: string,
  score: { correct: number; total: number; seconds: number }
): StudyDeck | null {
  const decks = getDecks();
  let updatedDeck: StudyDeck | null = null;
  const now = new Date().toISOString();

  const next = decks.map((deck) => {
    if (deck.id !== deckId) return deck;
    updatedDeck = {
      ...deck,
      updatedAt: now,
      lastStudiedAt: now,
      lastQuizScore: {
        ...score,
        completedAt: now,
      },
    };
    return updatedDeck;
  });

  if (updatedDeck) {
    persistDecks(next);
  }
  return updatedDeck;
}

export function deleteDeck(deckId: string): StudyDeck[] {
  const decks = getDecks();
  const next = decks.filter((deck) => deck.id !== deckId);
  persistDecks(next);
  return next;
}

export function calculateDeckMastery(deck: StudyDeck): {
  mastered: number;
  learning: number;
  newCount: number;
  total: number;
  percentage: number;
} {
  const total = deck.flashcards.length;
  let mastered = 0;
  let learning = 0;
  let newCount = 0;

  for (const card of deck.flashcards) {
    if (card.masteryLevel === "mastered") mastered += 1;
    else if (card.masteryLevel === "learning") learning += 1;
    else newCount += 1;
  }

  const percentage = total > 0 ? Math.round((mastered / total) * 100) : 0;
  return { mastered, learning, newCount, total, percentage };
}

function escapeCsvCell(value: string): string {
  const normalized = value.replace(/\r?\n/g, " ").trim();
  return `"${normalized.replace(/"/g, '""')}"`;
}

export function exportDeckToAnkiCSV(deck: StudyDeck): string {
  const header = ["Front", "Back", "Tags"].join(",");
  const rows = deck.flashcards.map((card) => {
    const backWithExample = `${card.back}\n\nExample: ${card.example}`;
    const safeTag = card.tag.trim().replace(/\s+/g, "_");
    return [
      escapeCsvCell(card.front),
      escapeCsvCell(backWithExample),
      escapeCsvCell(safeTag),
    ].join(",");
  });
  return [header, ...rows].join("\n");
}

export function exportDeckToJSON(deck: StudyDeck): string {
  return JSON.stringify(deck, null, 2);
}

export function slugifyFilename(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return slug || "notedeck-study-deck";
}

export function triggerDownload(
  filename: string,
  content: string,
  mimeType: string
): void {
  if (!isBrowser()) return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
