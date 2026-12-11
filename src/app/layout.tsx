import type { Metadata } from "next";
import { DoodleDefs, PencilDoodle, RulerDoodle } from "@/components/doodles";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "NoteDeck — Flashcards & Practice Quizzes From Your Notes",
  description:
    "Paste a lecture, article URL, or YouTube video to create flashcards and quick practice quizzes you'll actually remember.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="relative flex min-h-screen flex-col antialiased selection:bg-[var(--accent-tint)] selection:text-[var(--text-primary)]">
        <DoodleDefs />
        <div aria-hidden="true" className="noise-overlay" />

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-[10px] focus:border focus:border-[var(--border)] focus:bg-[var(--surface)] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-[var(--text-primary)]"
        >
          Skip to main content
        </a>

        <Navbar />

        <main
          id="main-content"
          className="mx-auto w-full max-w-5xl flex-1 px-4 pt-8 pb-16 sm:px-6"
        >
          {children}
        </main>

        <footer className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 border-t border-[var(--border)] px-4 py-6 sm:px-6">
          <p className="font-serif text-[14px] text-[var(--text-secondary)]">
            NoteDeck
          </p>
          <div
            aria-hidden="true"
            className="pointer-events-none flex items-center gap-2 opacity-65"
          >
            <PencilDoodle size={24} accent style={{ transform: "rotate(-6.2deg)" }} />
            <RulerDoodle size={38} style={{ transform: "rotate(3.1deg)" }} />
          </div>
        </footer>
      </body>
    </html>
  );
}
