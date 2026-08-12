import React from "react";
import Link from "next/link";
import KaizerLogo from "@/components/KaizerLogo";

export default function GeographyFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-surface py-12 text-muted-foreground">
      <div className="mx-auto max-w-[1300px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Col 1: Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <KaizerLogo className="h-7 w-auto" />
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Kaizer Geography is a modern, interactive map guessing game platform for exploring world countries, US states, and Indian states with distance and direction clues.
            </p>
          </div>

          {/* Col 2: Game Modes */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Game Modes
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link href="/games/daily-geography" className="hover:text-white transition-colors">
                  Daily Challenge
                </Link>
              </li>
              <li>
                <Link href="/games/guess-country" className="hover:text-white transition-colors">
                  Guess the Country on Map
                </Link>
              </li>
              <li>
                <Link href="/games/find-country" className="hover:text-white transition-colors">
                  Find on Map Mode
                </Link>
              </li>
              <li>
                <Link href="/games/country-shape-quiz" className="hover:text-white transition-colors">
                  Shape Silhouette Quiz
                </Link>
              </li>
              <li>
                <Link href="/games/speed-geography" className="hover:text-white transition-colors">
                  60-Second Speed Run
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Regional Maps */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Regional Maps
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link href="/countries" className="hover:text-white transition-colors">
                  World Countries (195+)
                </Link>
              </li>
              <li>
                <Link href="/us-states" className="hover:text-white transition-colors">
                  United States (50 States)
                </Link>
              </li>
              <li>
                <Link href="/india-states" className="hover:text-white transition-colors">
                  India States & UTs (36)
                </Link>
              </li>
              <li>
                <Link href="/geography" className="hover:text-white transition-colors">
                  All Geography Games
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Legal & Portal */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Platform & Privacy
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <span className="text-emerald-400">✓ 100% Client-Side Privacy</span>
              </li>
              <li>
                <span className="text-slate-400">✓ Zero Account Required</span>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-of-service" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/" className="hover:text-indigo-400 transition-colors">
                  ← Back to Main ToolPilot
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <span>© {new Date().getFullYear()} GeoGame Platform. All rights reserved.</span>
          <span>Open-Source Geographic Datasets via Natural Earth & Survey Data.</span>
        </div>
      </div>
    </footer>
  );
}
