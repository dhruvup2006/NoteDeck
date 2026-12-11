"use client";

import { ChevronLeft, ChevronRight, HelpCircle, RotateCcw, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BookStackDoodle, StarDoodle } from "@/components/doodles";
import type { Flashcard, MasteryLevel } from "@/types";

interface FlashcardDeckProps {
  cards: Flashcard[];
  onRateCard: (cardId: string, level: MasteryLevel) => void;
  filterLabel?: string | null;
  onClearFilter?: () => void;
}

const MASTERY_LABELS: Record<MasteryLevel, string> = {
  new: "New",
  learning: "Still learning",
  mastered: "Mastered",
};

export function FlashcardDeck({
  cards,
  onRateCard,
  filterLabel,
  onClearFilter,
}: FlashcardDeckProps) {
  const [queue, setQueue] = useState<string[]>(() => cards.map((c) => c.id));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [showShortcuts, setShowShortcuts] = useState(false);

  const cardSignature = useMemo(
    () => cards.map((c) => c.id).join("|"),
    [cards]
  );

  useEffect(() => {
    setQueue(cards.map((c) => c.id));
    setCurrentIndex(0);
    setIsFlipped(false);
    setReviewedCount(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardSignature]);

  const cardMap = useMemo(() => {
    const map = new Map<string, Flashcard>();
    for (const card of cards) {
      map.set(card.id, card);
    }
    return map;
  }, [cards]);

  const sessionComplete = queue.length > 0 && currentIndex >= queue.length;
  const activeCardId = !sessionComplete ? queue[currentIndex] : undefined;
  const activeCard = activeCardId ? cardMap.get(activeCardId) : undefined;

  const handleFlip = useCallback(() => {
    if (!activeCard) return;
    setIsFlipped((prev) => !prev);
  }, [activeCard]);

  const handlePrev = useCallback(() => {
    if (currentIndex <= 0) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, [currentIndex]);

  const handleNext = useCallback(() => {
    if (currentIndex >= queue.length) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => prev + 1);
  }, [currentIndex, queue.length]);

  const handleRate = useCallback(
    (rating: "still-learning" | "good" | "mastered") => {
      if (!activeCard) return;

      setIsFlipped(false);
      setReviewedCount((prev) => prev + 1);

      if (rating === "still-learning") {
        onRateCard(activeCard.id, "learning");
        setQueue((prevQueue) => {
          const insertAt = Math.min(prevQueue.length, currentIndex + 3);
          return [
            ...prevQueue.slice(0, insertAt),
            activeCard.id,
            ...prevQueue.slice(insertAt),
          ];
        });
        setCurrentIndex((prev) => prev + 1);
      } else if (rating === "good") {
        if (activeCard.masteryLevel === "new") {
          onRateCard(activeCard.id, "learning");
        }
        setCurrentIndex((prev) => prev + 1);
      } else {
        onRateCard(activeCard.id, "mastered");
        setCurrentIndex((prev) => prev + 1);
      }
    },
    [activeCard, currentIndex, onRateCard]
  );

  const handleRestartSession = () => {
    setQueue(cards.map((c) => c.id));
    setCurrentIndex(0);
    setIsFlipped(false);
    setReviewedCount(0);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.code === "Space") {
        event.preventDefault();
        handleFlip();
      } else if (event.code === "ArrowLeft") {
        event.preventDefault();
        handlePrev();
      } else if (event.code === "ArrowRight") {
        event.preventDefault();
        handleNext();
      } else if (event.key === "1") {
        event.preventDefault();
        handleRate("still-learning");
      } else if (event.key === "2") {
        event.preventDefault();
        handleRate("good");
      } else if (event.key === "3") {
        event.preventDefault();
        handleRate("mastered");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleFlip, handleNext, handlePrev, handleRate]);

  if (cards.length === 0) {
    return (
      <div className="surface-card p-8 text-center">
        <p className="text-[15px] text-[var(--text-secondary)]">
          No flashcards available in this view.
        </p>
      </div>
    );
  }

  const progressPct =
    queue.length > 0
      ? Math.min(
          100,
          Math.round((Math.min(currentIndex + 1, queue.length) / queue.length) * 100)
        )
      : 0;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {filterLabel && (
        <div className="surface-card flex flex-wrap items-center justify-between gap-3 px-5 py-3">
          <span className="text-[14px] font-medium text-[var(--text-primary)]">
            {filterLabel}
          </span>
          {onClearFilter && (
            <button
              type="button"
              onClick={onClearFilter}
              className="button button--ghost px-3 py-1.5 text-[13px]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Show all cards</span>
            </button>
          )}
        </div>
      )}

      {!sessionComplete && activeCard ? (
        <>
          {/* Progress Header */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[13px] text-[var(--text-secondary)]">
              <span>
                Card {currentIndex + 1} of {queue.length}
              </span>
              <span>{reviewedCount} reviewed this session</span>
            </div>
            <div
              className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Study session progress"
            >
              <div
                className="h-full rounded-full bg-[var(--text-primary)] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* 3D Flip Card Hero */}
          <div className="flip-scene h-[420px] w-full sm:h-[460px]">
            <button
              type="button"
              onClick={handleFlip}
              aria-pressed={isFlipped}
              aria-label={
                isFlipped
                  ? `Answer: ${activeCard.back}. Click or press Space to show question.`
                  : `Question: ${activeCard.front}. Click or press Space to show answer.`
              }
              className="block h-full w-full cursor-pointer rounded-xl text-left"
            >
              <div className={`flip-card-inner ${isFlipped ? "is-flipped" : ""}`}>
                {/* Question Side (Surface) */}
                <div className="flip-face flex h-full flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-12">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[13px] font-medium text-[var(--text-secondary)]">
                      Question
                    </span>
                    <span className="text-[13px] text-[var(--text-secondary)]">
                      {activeCard.tag} · {MASTERY_LABELS[activeCard.masteryLevel]}
                    </span>
                  </div>

                  <div className="my-auto overflow-y-auto py-4 text-center">
                    <h2 className="font-serif text-[26px] leading-[1.3] font-medium text-[var(--text-primary)] sm:text-[32px]">
                      {activeCard.front}
                    </h2>
                  </div>

                  <div className="text-center text-[13px] text-[var(--text-secondary)]">
                    Click card or press Space to flip
                  </div>
                </div>

                {/* Answer Side (Accent Tint) */}
                <div className="flip-face flip-face--back flex h-full flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--accent-tint)] p-7 sm:p-12">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[13px] font-medium text-[var(--text-primary)]">
                      Answer
                    </span>
                    <span className="text-[13px] text-[var(--text-secondary)]">
                      {activeCard.tag}
                    </span>
                  </div>

                  <div className="my-auto space-y-5 overflow-y-auto py-3 text-center">
                    <p className="font-serif text-[24px] leading-[1.35] font-medium text-[var(--text-primary)] sm:text-[30px]">
                      {activeCard.back}
                    </p>

                    <p className="mx-auto max-w-xl border-l-[3px] border-[var(--accent)] pl-4 text-left text-[14px] leading-relaxed text-[var(--text-secondary)]">
                      {activeCard.example}
                    </p>
                  </div>

                  <div className="text-center text-[13px] text-[var(--text-secondary)]">
                    How well did you know this?
                  </div>
                </div>
              </div>
            </button>
          </div>

          {/* Equal-sized Semantic Rating Buttons */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => handleRate("still-learning")}
              style={{ backgroundColor: "#3A1C1A", color: "#F27C73" }}
              className="flex h-full items-center justify-between gap-3 rounded-[10px] border border-[#5A2D2A] px-4 py-3.5 text-left transition-opacity hover:opacity-90"
            >
              <div className="flex flex-col">
                <span className="text-[15px] font-semibold">Still learning</span>
                <span className="text-[13px] opacity-90">&lt;10 min</span>
              </div>
              <kbd className="rounded border border-[#F27C73]/35 px-2 py-0.5 font-mono text-[13px] font-medium">
                1
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => handleRate("good")}
              style={{ backgroundColor: "#3A2E14", color: "#F2B656" }}
              className="flex h-full items-center justify-between gap-3 rounded-[10px] border border-[#5A4822] px-4 py-3.5 text-left transition-opacity hover:opacity-90"
            >
              <div className="flex flex-col">
                <span className="text-[15px] font-semibold">Good</span>
                <span className="text-[13px] opacity-90">3 days</span>
              </div>
              <kbd className="rounded border border-[#F2B656]/35 px-2 py-0.5 font-mono text-[13px] font-medium">
                2
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => handleRate("mastered")}
              style={{ backgroundColor: "#16301F", color: "#5FCB8F" }}
              className="flex h-full items-center justify-between gap-3 rounded-[10px] border border-[#265236] px-4 py-3.5 text-left transition-opacity hover:opacity-90"
            >
              <div className="flex flex-col">
                <span className="text-[15px] font-semibold">Mastered</span>
                <span className="text-[13px] opacity-90">7 days</span>
              </div>
              <kbd className="rounded border border-[#5FCB8F]/35 px-2 py-0.5 font-mono text-[13px] font-medium">
                3
              </kbd>
            </button>
          </div>

          {/* Quiet Ghost Navigation + "?" Shortcuts Popover */}
          <div className="relative flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="inline-flex items-center gap-1.5 rounded-[10px] px-3 py-2 text-[14px] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-40"
              aria-label="Previous flashcard"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowShortcuts((prev) => !prev)}
                aria-expanded={showShortcuts}
                aria-label="Keyboard shortcuts"
                title="Keyboard shortcuts"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[14px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
              </button>

              {showShortcuts && (
                <div
                  role="dialog"
                  aria-label="Keyboard shortcuts"
                  className="surface-card absolute bottom-10 left-1/2 z-20 w-64 -translate-x-1/2 p-4 shadow-lg"
                >
                  <p className="mb-2 text-[13px] font-semibold text-[var(--text-primary)]">
                    Keyboard shortcuts
                  </p>
                  <ul className="space-y-1.5 text-[13px] text-[var(--text-secondary)]">
                    <li className="flex items-center justify-between">
                      <span>Flip card</span>
                      <kbd className="rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[13px] text-[var(--text-primary)]">
                        Space
                      </kbd>
                    </li>
                    <li className="flex items-center justify-between">
                      <span>Previous / Skip</span>
                      <span className="flex gap-1">
                        <kbd className="rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[13px] text-[var(--text-primary)]">
                          ←
                        </kbd>
                        <kbd className="rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[13px] text-[var(--text-primary)]">
                          →
                        </kbd>
                      </span>
                    </li>
                    <li className="flex items-center justify-between">
                      <span>Rate recall</span>
                      <span className="flex gap-1">
                        <kbd className="rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[13px] text-[var(--text-primary)]">
                          1
                        </kbd>
                        <kbd className="rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[13px] text-[var(--text-primary)]">
                          2
                        </kbd>
                        <kbd className="rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[13px] text-[var(--text-primary)]">
                          3
                        </kbd>
                      </span>
                    </li>
                  </ul>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-[10px] px-3 py-2 text-[14px] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              aria-label="Skip to next flashcard"
            >
              <span>Skip</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </>
      ) : (
        <div className="surface-card p-8 text-center sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none mb-4 flex items-center justify-center gap-2"
          >
            <BookStackDoodle
              size={104}
              accent
              style={{ transform: "rotate(-2.2deg)" }}
            />
            <StarDoodle
              size={36}
              accent
              style={{ transform: "rotate(7.8deg)" }}
            />
          </div>
          <h3 className="font-serif text-2xl font-medium text-[var(--text-primary)]">
            Session complete
          </h3>
          <p className="mx-auto mt-2 max-w-md text-[15px] text-[var(--text-secondary)]">
            You finished {reviewedCount} card reviews. Your progress is saved.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRestartSession}
              className="button button--primary px-5 py-2.5 text-[14px]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Study again</span>
            </button>
            {filterLabel && onClearFilter && (
              <button
                type="button"
                onClick={onClearFilter}
                className="button button--ghost px-5 py-2.5 text-[14px]"
              >
                <span>Back to full deck</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
