"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/ThemeProvider";
import { getUserStats } from "../engine/storageService";
import {
  Globe,
  Map,
  Sparkles,
  Flame,
  Zap,
  Compass,
  Sun,
  Moon,
  Menu,
  X,
  Layers,
  ChevronDown,
  ArrowLeft,
} from "lucide-react";

import KaizerLogo from "@/components/KaizerLogo";

export default function GeographyHeader() {
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const [streak, setStreak] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mapsDropdown, setMapsDropdown] = useState(false);

  useEffect(() => {
    const stats = getUserStats();
    setStreak(stats.currentStreak);
  }, []);

  const isActive = (path: string) => pathname === path;

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/85 backdrop-blur-2xl">
      <div className="mx-auto flex h-16 max-w-[1300px] items-center justify-between px-4 sm:px-6">
        {/* Brand Logo with Kaizer Logo */}
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 no-underline transition-transform hover:scale-105 shrink-0"
          >
            <KaizerLogo className="h-8 w-auto" />
            <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[11px] font-bold text-indigo-400">
              🌍 Geography
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden items-center gap-1 lg:flex">
            <Link
              href="/games/daily-geography"
              className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                isActive("/games/daily-geography")
                  ? "bg-amber-500/20 text-amber-500 shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Flame className="h-4 w-4 text-amber-500" />
              <span>Daily Challenge</span>
            </Link>

            <Link
              href="/games/guess-country"
              className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                isActive("/games/guess-country")
                  ? "bg-indigo-500/20 text-indigo-500 shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Globe className="h-4 w-4 text-indigo-500" />
              <span>Guess Country</span>
            </Link>

            <Link
              href="/games/find-country"
              className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                isActive("/games/find-country")
                  ? "bg-violet-500/20 text-violet-500 shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Map className="h-4 w-4 text-violet-500" />
              <span>Find on Map</span>
            </Link>

            <Link
              href="/games/country-shape-quiz"
              className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                isActive("/games/country-shape-quiz")
                  ? "bg-sky-500/20 text-sky-500 shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Sparkles className="h-4 w-4 text-sky-500" />
              <span>Shape Quiz</span>
            </Link>

            <Link
              href="/games/speed-geography"
              className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                isActive("/games/speed-geography")
                  ? "bg-rose-500/20 text-rose-500 shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Zap className="h-4 w-4 text-rose-500" />
              <span>Speed Run</span>
            </Link>

            {/* Regional Maps Dropdown */}
            <div className="relative">
              <button
                onClick={() => setMapsDropdown((prev) => !prev)}
                className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
              >
                <Layers className="h-4 w-4 text-emerald-500" />
                <span>Regional Maps</span>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </button>

              {mapsDropdown && (
                <div
                  onMouseLeave={() => setMapsDropdown(false)}
                  className="absolute left-0 top-full mt-2 w-48 rounded-2xl border border-border bg-surface p-2 shadow-2xl backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-150"
                >
                  <Link
                    href="/countries"
                    onClick={() => setMapsDropdown(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted"
                  >
                    <span>🌍</span>
                    <span>World Countries</span>
                  </Link>
                  <Link
                    href="/us-states"
                    onClick={() => setMapsDropdown(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted"
                  >
                    <span>🇺🇸</span>
                    <span>US States Quiz</span>
                  </Link>
                  <Link
                    href="/india-states"
                    onClick={() => setMapsDropdown(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted"
                  >
                    <span>🇮🇳</span>
                    <span>India States Quiz</span>
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {/* Live Daily Streak */}
          <div className="flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-500 shadow-sm">
            <Flame className="h-4 w-4 fill-amber-500 text-amber-500" />
            <span>{streak} Streak</span>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors hover:bg-muted active:scale-95"
          >
            {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-500" />}
          </button>

          {/* Back to Tools Hub link */}
          <Link
            href="/"
            title="Return to Main Portal"
            className="hidden items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Tools</span>
          </Link>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Open mobile menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-foreground lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-slate-950/95 p-4 backdrop-blur-2xl lg:hidden animate-in slide-in-from-top-4 duration-200">
          <nav className="flex flex-col gap-1.5">
            <Link
              href="/games/daily-geography"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-amber-400 hover:bg-white/5"
            >
              <Flame className="h-4 w-4" />
              <span>Daily Challenge</span>
            </Link>
            <Link
              href="/games/guess-country"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-200 hover:bg-white/5"
            >
              <Globe className="h-4 w-4 text-indigo-400" />
              <span>Guess the Country</span>
            </Link>
            <Link
              href="/games/find-country"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-200 hover:bg-white/5"
            >
              <Map className="h-4 w-4 text-violet-400" />
              <span>Find on Map</span>
            </Link>
            <Link
              href="/games/country-shape-quiz"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-200 hover:bg-white/5"
            >
              <Sparkles className="h-4 w-4 text-sky-400" />
              <span>Shape Silhouette Quiz</span>
            </Link>
            <Link
              href="/games/speed-geography"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-200 hover:bg-white/5"
            >
              <Zap className="h-4 w-4 text-rose-400" />
              <span>Speed Run (60s)</span>
            </Link>

            <div className="my-2 border-t border-white/10 pt-2">
              <span className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Regional Datasets
              </span>
              <div className="mt-1 flex flex-col gap-1">
                <Link
                  href="/countries"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
                >
                  <span>🌍 World Countries</span>
                </Link>
                <Link
                  href="/us-states"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
                >
                  <span>🇺🇸 United States Quiz</span>
                </Link>
                <Link
                  href="/india-states"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
                >
                  <span>🇮🇳 India States & UTs</span>
                </Link>
              </div>
            </div>

            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-semibold text-slate-300"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Return to Main Portal</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
