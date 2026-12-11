"use client";

import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PencilDoodle, StopwatchDoodle } from "@/components/doodles";
import type { Flashcard, QuizQuestion } from "@/types";

interface QuizEngineProps {
  quiz: QuizQuestion[];
  flashcards: Flashcard[];
  onCompleteQuiz: (score: {
    correct: number;
    total: number;
    seconds: number;
  }) => void;
  onReviewMissed: (weakCardIds: string[]) => void;
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 3)
  );
}

export function QuizEngine({
  quiz,
  flashcards,
  onCompleteQuiz,
  onReviewMissed,
}: QuizEngineProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished || quiz.length === 0) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [finished, quiz.length]);

  const currentQuestion = quiz[currentIdx];
  const selectedOption = currentQuestion
    ? answers[currentQuestion.id]
    : undefined;
  const hasAnsweredCurrent = selectedOption !== undefined;

  const results = useMemo(() => {
    let correct = 0;
    const missed: QuizQuestion[] = [];
    for (const q of quiz) {
      if (answers[q.id] === q.correctIndex) {
        correct += 1;
      } else {
        missed.push(q);
      }
    }
    const percentage =
      quiz.length > 0 ? Math.round((correct / quiz.length) * 100) : 0;
    return { correct, total: quiz.length, percentage, missed };
  }, [answers, quiz]);

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion || hasAnsweredCurrent) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  };

  const handleAdvance = () => {
    if (currentIdx + 1 < quiz.length) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      setFinished(true);
      onCompleteQuiz({
        correct: results.correct,
        total: results.total,
        seconds: elapsedSeconds,
      });
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setCurrentIdx(0);
    setElapsedSeconds(0);
    setFinished(false);
  };

  const handleReviewMissedClick = () => {
    if (results.missed.length === 0) {
      onReviewMissed(flashcards.map((c) => c.id));
      return;
    }

    const missedTokens = new Set<string>();
    for (const q of results.missed) {
      for (const token of tokenize(`${q.question} ${q.explanation}`)) {
        missedTokens.add(token);
      }
    }

    const scored = flashcards
      .map((card) => {
        const cardTokens = tokenize(`${card.front} ${card.back} ${card.tag}`);
        let overlap = 0;
        for (const token of cardTokens) {
          if (missedTokens.has(token)) overlap += 1;
        }
        return { id: card.id, overlap };
      })
      .sort((a, b) => b.overlap - a.overlap);

    const matched = scored.filter((item) => item.overlap > 0).map((item) => item.id);
    if (matched.length > 0) {
      onReviewMissed(matched.slice(0, Math.max(3, results.missed.length * 2)));
      return;
    }

    const unmastered = flashcards
      .filter((c) => c.masteryLevel !== "mastered")
      .map((c) => c.id);
    onReviewMissed(
      unmastered.length > 0 ? unmastered : flashcards.map((c) => c.id)
    );
  };

  if (quiz.length === 0) {
    return (
      <div className="surface-card p-8 text-center">
        <p className="text-[15px] text-[var(--text-secondary)]">
          No quiz questions available for this deck.
        </p>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="surface-card p-6 text-center sm:p-8">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <StopwatchDoodle
              size={48}
              accent
              style={{ transform: "rotate(-7.1deg)" }}
            />
            <h3 className="font-serif text-3xl font-medium text-[var(--text-primary)]">
              Quiz score: {results.percentage}%
            </h3>
            <PencilDoodle
              size={46}
              accent
              style={{ transform: "rotate(4.8deg)" }}
            />
          </div>
          <p className="mt-2 text-[15px] text-[var(--text-secondary)]">
            You answered{" "}
            <strong className="font-semibold text-[var(--text-primary)]">
              {results.correct} of {results.total}
            </strong>{" "}
            questions correctly in{" "}
            <strong className="font-semibold text-[var(--text-primary)]">
              {formatDuration(elapsedSeconds)}
            </strong>
            .
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3 text-left">
            <div className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] p-4">
              <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-secondary)] uppercase">
                Score
              </p>
              <p className="mt-1 font-serif text-2xl font-medium text-[var(--text-primary)]">
                {results.percentage}%
              </p>
            </div>
            <div className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] p-4">
              <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-secondary)] uppercase">
                Correct
              </p>
              <p className="mt-1 font-serif text-2xl font-medium text-[var(--text-primary)]">
                {results.correct}/{results.total}
              </p>
            </div>
            <div className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] p-4">
              <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-secondary)] uppercase">
                Time
              </p>
              <p className="mt-1 font-serif text-2xl font-medium text-[var(--text-primary)]">
                {formatDuration(elapsedSeconds)}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleReviewMissedClick}
              className="button button--primary px-5 py-2.5 text-[14px]"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>
                {results.missed.length > 0
                  ? "Review missed concepts"
                  : "Review flashcards"}
              </span>
            </button>
            <button
              type="button"
              onClick={handleRetake}
              className="button button--ghost px-5 py-2.5 text-[14px]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Retake quiz</span>
            </button>
          </div>
        </div>

        {results.missed.length > 0 && (
          <div className="surface-card space-y-4 p-6">
            <h4 className="font-serif text-xl font-medium text-[var(--text-primary)]">
              Missed questions ({results.missed.length})
            </h4>
            <div className="space-y-3">
              {results.missed.map((q) => {
                const chosen = answers[q.id];
                return (
                  <div
                    key={q.id}
                    className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] p-4"
                  >
                    <p className="font-medium text-[var(--text-primary)]">{q.question}</p>
                    <p className="mt-2 text-[13px] text-[var(--text-secondary)]">
                      Your answer: {chosen !== undefined ? q.options[chosen] : "None"}
                    </p>
                    <p className="mt-1 text-[13px] font-medium text-[var(--text-primary)]">
                      Correct answer: {q.options[q.correctIndex]}
                    </p>
                    <p className="mt-2 border-l-[3px] border-[var(--accent)] pl-3 text-[14px] text-[var(--text-secondary)]">
                      {q.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  const progressPct = Math.round(((currentIdx + 1) / quiz.length) * 100);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header: Progress & Live Timer */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[var(--text-secondary)]">
          <span>
            Question {currentIdx + 1} of {quiz.length}
          </span>
          <span
            aria-label={`Elapsed time ${formatDuration(elapsedSeconds)}`}
            className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)]"
          >
            <Clock className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
            <span>{formatDuration(elapsedSeconds)}</span>
          </span>
        </div>

        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Quiz progress"
        >
          <div
            className="h-full rounded-full bg-[var(--text-primary)] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="surface-card space-y-6 p-6 sm:p-8">
        <h3 className="font-serif text-[22px] leading-snug font-medium text-[var(--text-primary)] sm:text-[26px]">
          {currentQuestion.question}
        </h3>

        <div className="space-y-3" role="radiogroup" aria-label="Answer options">
          {currentQuestion.options.map((option, optionIdx) => {
            const isSelected = selectedOption === optionIdx;
            const isCorrectOption = optionIdx === currentQuestion.correctIndex;

            let inlineStyle: React.CSSProperties | undefined;
            let optionClasses =
              "border-[var(--border)] bg-[var(--bg)] hover:border-[var(--text-secondary)] text-[var(--text-primary)]";

            if (hasAnsweredCurrent) {
              if (isCorrectOption) {
                optionClasses = "border-[#265236]";
                inlineStyle = { backgroundColor: "#16301F", color: "#5FCB8F" };
              } else if (isSelected) {
                optionClasses = "border-[#5A2D2A]";
                inlineStyle = { backgroundColor: "#3A1C1A", color: "#F27C73" };
              } else {
                optionClasses =
                  "border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] opacity-65";
              }
            }

            return (
              <button
                key={optionIdx}
                type="button"
                disabled={hasAnsweredCurrent}
                onClick={() => handleSelectOption(optionIdx)}
                style={inlineStyle}
                className={`flex w-full items-center justify-between gap-3 rounded-[10px] border px-4 py-3.5 text-left text-[15px] font-medium transition-colors ${optionClasses}`}
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border border-current/25 text-[13px] font-semibold">
                    {String.fromCharCode(65 + optionIdx)}
                  </span>
                  <span>{option}</span>
                </div>

                {hasAnsweredCurrent && isCorrectOption && (
                  <CheckCircle2
                    className="h-5 w-5 shrink-0"
                    aria-label="Correct answer"
                  />
                )}
                {hasAnsweredCurrent && isSelected && !isCorrectOption && (
                  <XCircle
                    className="h-5 w-5 shrink-0"
                    aria-label="Incorrect selection"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Instant Explanation Reveal */}
        {hasAnsweredCurrent && (
          <div aria-live="polite" className="space-y-4 pt-2">
            <div className="border-l-[3px] border-[var(--accent)] pl-4">
              <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                {selectedOption === currentQuestion.correctIndex
                  ? "Correct"
                  : "Not quite"}
              </p>
              <p className="mt-1 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                {currentQuestion.explanation}
              </p>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleAdvance}
                className="button button--primary px-5 py-2.5 text-[14px]"
              >
                <span>
                  {currentIdx + 1 < quiz.length ? "Next question" : "View score"}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
