"use client";

import { useRouter } from "next/navigation";
import {
  AlertCircle,
  FileText,
  Globe,
  Loader2,
  Youtube,
} from "lucide-react";
import { useEffect, useState } from "react";
import { HourglassDoodle } from "@/components/doodles";
import { saveDeck } from "@/lib/storage";
import type { Difficulty, SourceType, StudyDeck } from "@/types";

const SAMPLE_CS_LECTURE = `Distributed Systems & Consensus — Lecture 7 Notes

1. The CAP Theorem (Brewer's Theorem):
In any networked shared-data system, you can provide at most two of the following three guarantees simultaneously during a network partition:
- Consistency (Linearizability): Every read receives the most recent write or an error.
- Availability: Every request received by a non-failing node results in a non-error response, without guaranteeing it contains the most recent write.
- Partition Tolerance: The system continues to operate despite arbitrary message loss or delay between nodes.
Because network partitions are inevitable in real distributed systems, architects must choose between CP (e.g., ZooKeeper, etcd, HBase) and AP (e.g., Cassandra, DynamoDB) behavior when a partition occurs.

2. Raft Consensus Algorithm:
Raft achieves consensus in a replicated state machine by decomposing the problem into Leader Election, Log Replication, and Safety.
- Each server is in one of three states: Leader, Follower, or Candidate.
- Time is divided into monotonically increasing Terms.
- Heartbeats from the leader prevent followers from starting elections. If a follower's randomized election timeout expires without hearing from a leader, it becomes a Candidate, increments its term, and requests votes.
- A majority quorum (N/2 + 1) is required to elect a leader and commit log entries, preventing split-brain scenarios.

3. LSM-Trees vs. B-Trees in Storage Engines:
- B-Trees store fixed-size pages (typically 4KB–16KB) on disk and update data in-place. They offer predictable, fast point reads (O(log N)) but suffer from write amplification on random writes.
- Log-Structured Merge-Trees (LSM-Trees) buffer writes in an in-memory MemTable (often a skip list or red-black tree) and append to a Write-Ahead Log (WAL) for durability. When full, the MemTable flushes to immutable sorted SSTables on disk, which are periodically merged via background compaction. LSM-Trees excel at high write throughput, used in RocksDB, LevelDB, and Cassandra, while Bloom filters accelerate point lookups by avoiding unnecessary SSTable disk reads.`;

const LOADING_STEPS = [
  "Reading your lecture...",
  "Writing cards...",
] as const;

const TABS: {
  id: SourceType;
  label: string;
  Icon: typeof Youtube;
  placeholder: string;
  helper: string;
}[] = [
  {
    id: "youtube",
    label: "YouTube Link",
    Icon: Youtube,
    placeholder: "https://www.youtube.com/watch?v=...",
    helper: "Works with standard YouTube links, youtu.be, and Shorts with captions.",
  },
  {
    id: "article",
    label: "Article URL",
    Icon: Globe,
    placeholder: "https://example.com/articles/distributed-systems",
    helper: "Pulls the main article text and leaves out menus and sidebars.",
  },
  {
    id: "text",
    label: "Paste Notes",
    Icon: FileText,
    placeholder: "Paste lecture notes, textbook excerpts, or study outlines (minimum 50 characters)...",
    helper: "Long lectures are automatically trimmed to cover the start, middle, and end.",
  },
];

const CARD_COUNTS = [8, 12, 16] as const;

const DIFFICULTIES: { value: Difficulty; label: string; hint: string }[] = [
  { value: "beginner", label: "Core Concepts", hint: "Key ideas and definitions" },
  { value: "intermediate", label: "Exam Prep", hint: "Comparisons and common traps" },
  { value: "advanced", label: "Deep Dive", hint: "Tradeoffs and edge cases" },
];

export function InputHub() {
  const router = useRouter();
  const [sourceType, setSourceType] = useState<SourceType>("youtube");
  const [content, setContent] = useState("");
  const [cardCount, setCardCount] = useState<number>(12);
  const [difficulty, setDifficulty] = useState<Difficulty>("intermediate");
  const [isGenerating, setIsGenerating] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isGenerating) {
      setStepIndex(0);
      return;
    }

    const interval = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % LOADING_STEPS.length);
    }, 1800);
    return () => window.clearInterval(interval);
  }, [isGenerating]);

  const activeTab = TABS.find((t) => t.id === sourceType) ?? TABS[0];

  const handleTrySample = () => {
    setSourceType("text");
    setContent(SAMPLE_CS_LECTURE);
    setCardCount(12);
    setDifficulty("intermediate");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = content.trim();
    if (!trimmed) {
      setError("Please enter a YouTube URL, article URL, or lecture notes to continue.");
      return;
    }
    if (sourceType === "text" && trimmed.length < 50) {
      setError("Please paste at least 50 characters of notes so we can build a useful deck.");
      return;
    }

    setIsGenerating(true);
    setStepIndex(0);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceType,
          content: trimmed,
          cardCount,
          difficulty,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data?.error || "Failed to generate deck. Please try again.");
        setIsGenerating(false);
        return;
      }

      const now = new Date().toISOString();
      const newDeck: StudyDeck = {
        id:
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `deck-${Date.now()}`,
        title: data.title,
        summary: data.summary,
        sourceType,
        sourceLabel:
          sourceType === "text" ? "Pasted Lecture Notes" : trimmed.slice(0, 120),
        difficulty,
        createdAt: now,
        updatedAt: now,
        flashcards: data.flashcards,
        quiz: data.quiz,
      };

      saveDeck(newDeck);
      router.push(`/study/${newDeck.id}`);
    } catch {
      setError("Network error while creating your deck. Please check your connection and try again.");
      setIsGenerating(false);
    }
  };

  return (
    <section
      id="input-hub"
      aria-labelledby="input-hub-heading"
      className="surface-card scroll-mt-10 p-6 sm:p-8"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Source input type"
          className="inline-flex flex-wrap gap-2"
        >
          {TABS.map(({ id, label, Icon }) => {
            const selected = sourceType === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`panel-${id}`}
                id={`tab-${id}`}
                disabled={isGenerating}
                onClick={() => {
                  setSourceType(id);
                  setError(null);
                }}
                className={`inline-flex items-center gap-2 rounded-[10px] border px-3.5 py-2 text-[14px] font-medium transition-colors ${
                  selected
                    ? "border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--text-primary)]"
                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleTrySample}
          disabled={isGenerating}
          className="button button--ghost px-3.5 py-2 text-[14px]"
        >
          Try sample lecture
        </button>
      </div>

      <h2 id="input-hub-heading" className="sr-only">
        Create a study deck
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div
          role="tabpanel"
          id={`panel-${activeTab.id}`}
          aria-labelledby={`tab-${activeTab.id}`}
        >
          <label
            htmlFor="source-input"
            className="mb-2 block text-[14px] font-medium text-[var(--text-primary)]"
          >
            {activeTab.label}
          </label>

          {sourceType === "text" ? (
            <textarea
              id="source-input"
              rows={7}
              value={content}
              disabled={isGenerating}
              onChange={(e) => setContent(e.target.value)}
              placeholder={activeTab.placeholder}
              className="field-input w-full resize-y px-4 py-3 text-[15px] leading-relaxed"
            />
          ) : (
            <input
              id="source-input"
              type="url"
              value={content}
              disabled={isGenerating}
              onChange={(e) => setContent(e.target.value)}
              placeholder={activeTab.placeholder}
              className="field-input w-full px-4 py-3 text-[15px]"
            />
          )}

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[13px] text-[var(--text-secondary)]">
            <span>{activeTab.helper}</span>
            {sourceType === "text" && (
              <span>{content.trim().length.toLocaleString()} characters</span>
            )}
          </div>
        </div>

        {/* Configuration row */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <span className="mb-2 block text-[12px] font-medium tracking-[0.08em] text-[var(--text-secondary)] uppercase">
              Deck Size
            </span>
            <div className="grid grid-cols-3 gap-2">
              {CARD_COUNTS.map((count) => {
                const active = cardCount === count;
                return (
                  <button
                    key={count}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => setCardCount(count)}
                    aria-pressed={active}
                    className={`rounded-[10px] border px-3 py-2.5 text-[14px] font-medium transition-colors ${
                      active
                        ? "border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--text-primary)]"
                        : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {count} Cards
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="difficulty-select"
              className="mb-2 block text-[12px] font-medium tracking-[0.08em] text-[var(--text-secondary)] uppercase"
            >
              Difficulty
            </label>
            <select
              id="difficulty-select"
              value={difficulty}
              disabled={isGenerating}
              onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              className="field-input w-full px-4 py-2.5 text-[14px] font-medium"
            >
              {DIFFICULTIES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label} — {item.hint}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-[10px] border border-[var(--accent)] bg-[var(--accent-tint)] px-4 py-3 text-[14px] text-[var(--text-primary)]"
          >
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <p className="text-[13px] text-[var(--text-secondary)]">
            Creates {cardCount} flashcards and a 6-question practice quiz.
          </p>
          <button
            type="submit"
            disabled={isGenerating}
            className="button button--primary w-full px-6 py-3 text-[15px] sm:w-auto"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>{LOADING_STEPS[stepIndex]}</span>
              </>
            ) : (
              <span>Generate deck</span>
            )}
          </button>
        </div>
      </form>

      {isGenerating && (
        <div
          aria-live="polite"
          className="mt-6 flex items-center gap-4 rounded-[10px] border border-[var(--border)] bg-[var(--bg)] p-4"
        >
          <HourglassDoodle
            size={44}
            accent
            animated
            style={{ transform: "rotate(-3.1deg)" }}
          />
          <div>
            <p className="text-[15px] font-medium text-[var(--text-primary)]">
              {LOADING_STEPS[stepIndex]}
            </p>
            <p className="text-[13px] text-[var(--text-secondary)]">
              Creating your flashcards and 6-question practice quiz.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
