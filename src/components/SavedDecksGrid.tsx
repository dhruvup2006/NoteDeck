"use client";

import Link from "next/link";
import { Download, FileJson, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { OpenBookDoodle, StickyNoteDoodle } from "@/components/doodles";
import {
  calculateDeckMastery,
  deleteDeck,
  exportDeckToAnkiCSV,
  exportDeckToJSON,
  getDecks,
  slugifyFilename,
  subscribeToDecks,
  triggerDownload,
} from "@/lib/storage";
import type { SourceType, StudyDeck } from "@/types";

const SOURCE_LABELS: Record<SourceType, { label: string; dotClass: string }> = {
  youtube: { label: "YouTube", dotClass: "bg-[var(--text-secondary)]" },
  article: { label: "Article", dotClass: "bg-[var(--text-secondary)]" },
  text: { label: "Notes", dotClass: "bg-[var(--text-secondary)]" },
};

function formatLastStudied(isoString?: string): string {
  if (!isoString) return "Not studied yet";
  const timestamp = Date.parse(isoString);
  if (Number.isNaN(timestamp)) return "Not studied yet";

  const diffMs = Math.max(0, Date.now() - timestamp);
  const diffMins = Math.floor(diffMs / 60_000);
  if (diffMins < 1) return "Last studied just now";
  if (diffMins < 60) {
    return `Last studied ${diffMins} ${diffMins === 1 ? "minute" : "minutes"} ago`;
  }
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) {
    return `Last studied ${diffHours} ${diffHours === 1 ? "hour" : "hours"} ago`;
  }
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "Last studied yesterday";
  return `Last studied ${diffDays} days ago`;
}

export function SavedDecksGrid() {
  const [decks, setDecks] = useState<StudyDeck[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      setDecks(getDecks());
      setHydrated(true);
    };
    sync();
    return subscribeToDecks(sync);
  }, []);

  const handleConfirmDelete = (deck: StudyDeck) => {
    const updated = deleteDeck(deck.id);
    setDecks(updated);
    setConfirmDeleteId(null);
  };

  const handleExportCSV = (deck: StudyDeck) => {
    const csv = exportDeckToAnkiCSV(deck);
    triggerDownload(
      `${slugifyFilename(deck.title)}-anki.csv`,
      csv,
      "text/csv;charset=utf-8;"
    );
  };

  const handleExportJSON = (deck: StudyDeck) => {
    const json = exportDeckToJSON(deck);
    triggerDownload(
      `${slugifyFilename(deck.title)}.json`,
      json,
      "application/json;charset=utf-8;"
    );
  };

  return (
    <section
      id="saved-decks"
      aria-labelledby="saved-decks-heading"
      className="scroll-mt-10"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="saved-decks-heading"
            className="font-serif text-2xl font-medium text-[var(--text-primary)] sm:text-[28px]"
          >
            Saved decks
          </h2>
          <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
            Stored in your browser so you can review anytime or export to Anki.
          </p>
        </div>
        {hydrated && decks.length > 0 && (
          <span className="text-[13px] font-medium text-[var(--text-secondary)]">
            {decks.length} {decks.length === 1 ? "deck" : "decks"}
          </span>
        )}
      </div>

      {!hydrated ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="surface-card h-52 p-5 opacity-60" />
          ))}
        </div>
      ) : decks.length === 0 ? (
        <div className="surface-card flex flex-col items-center px-6 py-12 text-center">
          <div
            aria-hidden="true"
            className="pointer-events-none mb-4 flex items-center justify-center gap-3"
          >
            <OpenBookDoodle size={88} accent style={{ transform: "rotate(-4.4deg)" }} />
            <StickyNoteDoodle size={54} accent style={{ transform: "rotate(5.7deg)" }} />
          </div>
          <p className="font-serif text-xl font-medium text-[var(--text-primary)]">
            No decks yet. Paste your first lecture.
          </p>
          <a
            href="#input-hub"
            onClick={() => {
              const el = document.getElementById("source-input");
              if (el) el.focus();
            }}
            className="button button--primary mt-5 px-5 py-2.5 text-[14px]"
          >
            Make my first deck
          </a>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {decks.map((deck) => {
            const { total, percentage } = calculateDeckMastery(deck);
            const sourceMeta = SOURCE_LABELS[deck.sourceType];
            const isConfirming = confirmDeleteId === deck.id;

            return (
              <article
                key={deck.id}
                className="surface-card group flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex min-h-8 items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--text-secondary)]">
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full ${sourceMeta.dotClass} opacity-65`}
                      />
                      <span>{sourceMeta.label}</span>
                    </span>

                    {isConfirming ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleConfirmDelete(deck)}
                          className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-[13px] font-medium text-[var(--text-primary)] hover:border-[var(--text-secondary)]"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-md px-2 py-1 text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(deck.id)}
                        aria-label={`Delete deck ${deck.title}`}
                        title="Delete deck"
                        className="rounded-md p-1.5 text-[var(--text-secondary)] opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 hover:bg-[var(--bg)] hover:text-[var(--text-primary)] focus-visible:opacity-100"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <h3 className="mt-3 line-clamp-2 font-serif text-xl leading-snug font-medium text-[var(--text-primary)]">
                    {deck.title}
                  </h3>

                  <p className="mt-2 text-[13px] text-[var(--text-secondary)]">
                    {total} cards · {formatLastStudied(deck.lastStudiedAt)}
                  </p>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-[13px] text-[var(--text-secondary)]">
                      <span>Mastered</span>
                      <span>{percentage}%</span>
                    </div>
                    <div
                      className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg)]"
                      role="progressbar"
                      aria-valuenow={percentage}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Mastery progress for ${deck.title}: ${percentage}%`}
                    >
                      <div
                        className="h-full rounded-full bg-[var(--text-primary)] transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Link
                      href={`/study/${deck.id}`}
                      className="button flex-1 px-3.5 py-2 text-[14px]"
                    >
                      Study deck
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleExportCSV(deck)}
                      className="button button--ghost px-3 py-2 text-[13px]"
                      title="Export Anki CSV"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>CSV</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleExportJSON(deck)}
                      aria-label={`Export ${deck.title} as JSON`}
                      title="Export JSON"
                      className="button button--ghost p-2"
                    >
                      <FileJson className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
