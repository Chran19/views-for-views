"use client";

import React from "react";
import Link from "next/link";
import { useTheme } from "@/components/ThemeProvider";
import { Sun, Moon, ArrowLeft, Compass } from "lucide-react";
import KaizerLogo from "@/components/KaizerLogo";

export default function GeographyHeader() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/90 backdrop-blur-2xl">
      <div className="mx-auto flex h-16 max-w-[1300px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 no-underline transition-opacity hover:opacity-85 shrink-0"
          >
            <KaizerLogo className="h-8 w-auto" />
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-widest text-accent">
              <Compass className="h-3 w-3" />
              Atlas
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 ml-4 text-xs font-semibold">
            <Link href="/geography" className="rounded-lg px-2.5 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
              States Quiz
            </Link>
            <Link href="/countries" className="rounded-lg px-2.5 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
              World Atlas
            </Link>
            <Link href="/us-states" className="rounded-lg px-2.5 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
              US States
            </Link>
            <Link href="/india-states" className="rounded-lg px-2.5 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
              India States
            </Link>
          </nav>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors hover:bg-muted active:scale-95"
          >
            {theme === "dark" ? <Sun className="h-4 w-4 text-accent" /> : <Moon className="h-4 w-4 text-primary" />}
          </button>

          {/* Return to Tools Hub */}
          <Link
            href="/"
            title="Return to Main Portal"
            className="flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Tools</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
