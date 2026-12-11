import { WavyDividerDoodle } from "@/components/doodles";
import { InputHub } from "@/components/InputHub";
import { PageMarginDoodles } from "@/components/PageMarginDoodles";
import { SavedDecksGrid } from "@/components/SavedDecksGrid";

export default function GeneratePage() {
  return (
    <div className="space-y-10 py-4 sm:py-6">
      <PageMarginDoodles />

      <section className="max-w-2xl">
        <h1 className="font-serif text-[clamp(1.85rem,3.6vw,2.65rem)] leading-[1.15] font-medium tracking-normal text-[var(--text-primary)]">
          Paste a lecture. Get flashcards you&apos;ll remember.
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-[var(--text-secondary)] sm:text-base">
          Drop in your notes, a web article, or a YouTube lecture to build study
          cards and a quick practice quiz.
        </p>
      </section>

      <InputHub />

      <WavyDividerDoodle />

      <SavedDecksGrid />

      <section aria-label="How NoteDeck works" className="pt-2">
        <details className="surface-card p-5 sm:p-6">
          <summary className="cursor-pointer list-none text-[15px] font-medium text-[var(--text-primary)] marker:hidden">
            How it works
          </summary>
          <div className="mt-3 space-y-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
            <p>
              NoteDeck extracts readable text from YouTube captions, web articles,
              or pasted notes. Inputs longer than 15,000 characters use
              beginning, middle, and end sampling so long lectures stay covered.
            </p>
            <p>
              Each deck opens in a 3D flip-card study workspace backed by a
              Leitner spaced-repetition queue (cards marked &ldquo;Still
              learning&rdquo; return later in your session), paired with a
              6-question timed quiz and Anki CSV export.
            </p>
          </div>
        </details>
      </section>
    </div>
  );
}
