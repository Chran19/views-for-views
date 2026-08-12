"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/ThemeProvider";
import { Sun, Moon, ArrowLeft } from "lucide-react";
import KaizerLogo from "@/components/KaizerLogo";

export default function GeographyHeader() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/85 backdrop-blur-2xl">
      <div className="mx-auto flex h-16 max-w-[1300px] items-center justify-between px-4 sm:px-6">
        {/* Brand Logo with Kaizer Logo */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 no-underline transition-transform hover:scale-105 shrink-0"
          >
            <KaizerLogo className="h-8 w-auto" />
            <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-bold text-indigo-400">
              Geography
            </span>
          </Link>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors hover:bg-muted active:scale-95"
          >
            {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-500" />}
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
