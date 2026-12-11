"use client";

import Link from "next/link";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { getDecks, subscribeToDecks } from "@/lib/storage";

const THEME_STORAGE_KEY = "notedeck_theme";

export function Navbar() {
  const [deckCount, setDeckCount] = useState<number>(0);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const sync = () => {
      setDeckCount(getDecks().length);
    };
    sync();
    return subscribeToDecks(sync);
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "dark" || saved === "light") {
        document.documentElement.dataset.theme = saved;
        setTheme(saved);
      } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        setTheme("dark");
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <header className="mx-auto w-full max-w-5xl border-b border-[var(--border)] px-4 py-4 sm:px-6">
      <nav
        aria-label="Primary navigation"
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <Link
          href="/"
          className="font-serif text-2xl font-medium tracking-normal text-[var(--text-primary)]"
        >
          NoteDeck
        </Link>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="button button--ghost h-9 w-9 p-0"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/generate#saved-decks"
            className="button button--ghost px-3.5 py-2 text-[14px]"
            aria-label={`Saved decks (${deckCount})`}
          >
            <span>Saved Decks</span>
            <span className="inline-flex min-w-5 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 text-[13px] font-medium text-[var(--text-secondary)]">
              {deckCount}
            </span>
          </Link>

          <Link
            href="/generate#input-hub"
            className="button button--ghost px-3.5 py-2 text-[14px]"
          >
            New Deck
          </Link>
        </div>
      </nav>
    </header>
  );
}
