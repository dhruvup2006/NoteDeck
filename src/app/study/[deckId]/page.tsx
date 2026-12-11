"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Download, Info, Layers, List, Timer } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FlashcardDeck } from "@/components/FlashcardDeck";
import { PageMarginDoodles } from "@/components/PageMarginDoodles";
import { QuizEngine } from "@/components/QuizEngine";
import {
  calculateDeckMastery,
  exportDeckToAnkiCSV,
  getDeckById,
  slugifyFilename,
  triggerDownload,
  updateCardMastery,
  updateDeckQuizScore,
} from "@/lib/storage";
import type { MasteryLevel, StudyDeck } from "@/types";

type StudyMode = "flashcards" | "quiz" | "all";

export default function StudyWorkspacePage() {
  const params = useParams<{ deckId: string }>();
  const deckId = typeof params?.deckId === "string" ? params.deckId : "";

  const [deck, setDeck] = useState<StudyDeck | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [mode, setMode] = useState<StudyMode>("flashcards");
  const [showSummary, setShowSummary] = useState(false);
  const [weakCardIds, setWeakCardIds] = useState<string[] | null>(null);

  useEffect(() => {
    if (!deckId) {
      setHydrated(true);
      return;
    }
    setDeck(getDeckById(deckId));
    setHydrated(true);
  }, [deckId]);

  const handleRateCard = useCallback(
    (cardId: string, level: MasteryLevel) => {
      if (!deckId) return;
      const updated = updateCardMastery(deckId, cardId, level);
      if (updated) {
        setDeck(updated);
      }
    },
    [deckId]
  );

  const handleCompleteQuiz = useCallback(
    (score: { correct: number; total: number; seconds: number }) => {
      if (!deckId) return;
      const updated = updateDeckQuizScore(deckId, score);
      if (updated) {
        setDeck(updated);
      }
    },
    [deckId]
  );

  const handleReviewMissed = useCallback((ids: string[]) => {
    setWeakCardIds(ids);
    setMode("flashcards");
  }, []);

  const visibleFlashcards = useMemo(() => {
    if (!deck) return [];
    if (!weakCardIds || weakCardIds.length === 0) return deck.flashcards;
    const idSet = new Set(weakCardIds);
    const filtered = deck.flashcards.filter((card) => idSet.has(card.id));
    return filtered.length > 0 ? filtered : deck.flashcards;
  }, [deck, weakCardIds]);

  const mastery = useMemo(
    () => (deck ? calculateDeckMastery(deck) : null),
    [deck]
  );

  if (!hydrated) {
    return (
      <div className="space-y-6">
        <div className="surface-card h-24" />
        <div className="surface-card h-96" />
      </div>
    );
  }

  if (!deck) {
    return (
      <div className="surface-card mx-auto max-w-xl p-8 text-center">
        <h1 className="font-serif text-2xl font-medium text-[var(--text-primary)]">
          Study deck not found
        </h1>
        <p className="mt-2 text-[15px] text-[var(--text-secondary)]">
          This deck may have been deleted from your browser or the link is invalid.
        </p>
        <div className="mt-6">
          <Link href="/generate" className="button button--primary px-5 py-2.5 text-[14px]">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to NoteDeck</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageMarginDoodles />
      {/* Top Bar */}
      <section className="surface-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Link
              href="/generate"
              aria-label="Back to generator"
              className="button button--ghost p-2.5"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>

            <div>
              <h1 className="font-serif text-xl font-medium text-[var(--text-primary)] sm:text-2xl">
                {deck.title}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-[var(--text-secondary)]">
                <span>
                  {mastery?.mastered ?? 0}/{mastery?.total ?? deck.flashcards.length} mastered (
                  {mastery?.percentage ?? 0}%)
                </span>
                {deck.lastQuizScore && (
                  <span>
                    · Last quiz: {deck.lastQuizScore.correct}/{deck.lastQuizScore.total}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Source Summary Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowSummary((prev) => !prev)}
                aria-expanded={showSummary}
                className="button button--ghost px-3.5 py-2 text-[13px]"
              >
                <Info className="h-4 w-4" aria-hidden="true" />
                <span>Summary</span>
              </button>

              {showSummary && (
                <div
                  role="dialog"
                  aria-label="Source summary"
                  className="surface-card absolute right-0 z-20 mt-2 w-80 max-w-[calc(100vw-2rem)] p-4 text-left shadow-lg"
                >
                  <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-secondary)] uppercase">
                    Summary
                  </p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--text-primary)]">
                    {deck.summary}
                  </p>
                  {deck.sourceLabel && (
                    <p className="mt-2 truncate text-[13px] text-[var(--text-secondary)]">
                      Source: {deck.sourceLabel}
                    </p>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  `${slugifyFilename(deck.title)}-anki.csv`,
                  exportDeckToAnkiCSV(deck),
                  "text/csv;charset=utf-8;"
                )
              }
              className="button button--ghost px-3.5 py-2 text-[13px]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="mt-5 border-t border-[var(--border)] pt-4">
          <div
            role="tablist"
            aria-label="Study workspace mode"
            className="inline-flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "flashcards"}
              onClick={() => setMode("flashcards")}
              className={`inline-flex items-center gap-2 rounded-[10px] border px-3.5 py-2 text-[14px] font-medium transition-colors ${
                mode === "flashcards"
                  ? "border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--text-primary)]"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
              <span>Flashcards</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === "quiz"}
              onClick={() => setMode("quiz")}
              className={`inline-flex items-center gap-2 rounded-[10px] border px-3.5 py-2 text-[14px] font-medium transition-colors ${
                mode === "quiz"
                  ? "border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--text-primary)]"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Timer className="h-4 w-4" aria-hidden="true" />
              <span>Quiz</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === "all"}
              onClick={() => setMode("all")}
              className={`inline-flex items-center gap-2 rounded-[10px] border px-3.5 py-2 text-[14px] font-medium transition-colors ${
                mode === "all"
                  ? "border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--text-primary)]"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <List className="h-4 w-4" aria-hidden="true" />
              <span>All cards</span>
            </button>
          </div>
        </div>
      </section>

      {/* Active Mode Content */}
      {mode === "flashcards" && (
        <FlashcardDeck
          cards={visibleFlashcards}
          onRateCard={handleRateCard}
          filterLabel={
            weakCardIds && weakCardIds.length > 0
              ? `Reviewing ${visibleFlashcards.length} missed concepts from your quiz`
              : null
          }
          onClearFilter={() => setWeakCardIds(null)}
        />
      )}

      {mode === "quiz" && (
        <QuizEngine
          quiz={deck.quiz}
          flashcards={deck.flashcards}
          onCompleteQuiz={handleCompleteQuiz}
          onReviewMissed={handleReviewMissed}
        />
      )}

      {mode === "all" && (
        <section aria-label="All flashcards list" className="grid gap-4 md:grid-cols-2">
          {deck.flashcards.map((card, idx) => (
            <article
              key={card.id}
              className="surface-card flex flex-col justify-between p-6"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-[13px] text-[var(--text-secondary)]">
                  <span>
                    #{idx + 1} · {card.tag}
                  </span>
                  <span className="capitalize">{card.masteryLevel}</span>
                </div>

                <h3 className="font-serif text-lg font-medium text-[var(--text-primary)]">
                  {card.front}
                </h3>
                <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">
                  {card.back}
                </p>
              </div>

              <p className="mt-4 border-l-[3px] border-[var(--accent)] pl-3 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                {card.example}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleRateCard(card.id, "learning")}
                  className="button button--ghost px-3 py-1.5 text-[13px]"
                >
                  Still learning
                </button>
                <button
                  type="button"
                  onClick={() => handleRateCard(card.id, "mastered")}
                  className="button px-3 py-1.5 text-[13px]"
                >
                  Mark mastered
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
