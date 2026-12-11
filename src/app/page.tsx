import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HeroDoodleComposition } from "@/components/HeroDoodleComposition";

export default function HomePage() {
  return (
    <section className="flex min-h-[calc(100svh-140px)] items-center py-8 sm:py-12">
      <div className="grid w-full items-center gap-10 md:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div>
          <h1 className="font-serif text-[clamp(3rem,7.5vw,5.25rem)] leading-[1.05] font-medium tracking-normal text-[var(--text-primary)]">
            NoteDeck
          </h1>

          <p className="mt-4 max-w-xl font-serif text-[clamp(1.25rem,2.2vw,1.65rem)] leading-snug font-medium text-[var(--text-primary)]">
            Paste a lecture. Get flashcards you&apos;ll remember.
          </p>

          <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Drop in your notes, a web article, or a YouTube lecture to build study
            cards and a quick practice quiz.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/generate"
              className="button button--primary px-6 py-3 text-[15px]"
            >
              <span>Make my first deck</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/generate#saved-decks"
              className="button button--ghost px-5 py-3 text-[15px]"
            >
              View saved decks
            </Link>
          </div>
        </div>

        <HeroDoodleComposition />
      </div>
    </section>
  );
}
