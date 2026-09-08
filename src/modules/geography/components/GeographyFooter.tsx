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
              Kaizer Atlas & Geography is an interactive cartographic quiz platform for exploring world countries, US states, and Indian states with precision distance and bearing clues.
            </p>
          </div>

          {/* Col 2: Game Modes */}
          <div className="space-y-2.5">
            <h4 className="font-serif text-sm font-bold uppercase tracking-wider text-foreground">
              Game Modes
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link href="/games/daily-geography" className="hover:text-primary transition-colors">
                  Daily Challenge
                </Link>
              </li>
              <li>
                <Link href="/games/guess-country" className="hover:text-primary transition-colors">
                  Guess the Country on Map
                </Link>
              </li>
              <li>
                <Link href="/games/find-country" className="hover:text-primary transition-colors">
                  Find on Map Mode
                </Link>
              </li>
              <li>
                <Link href="/games/country-shape-quiz" className="hover:text-primary transition-colors">
                  Shape Silhouette Quiz
                </Link>
              </li>
              <li>
                <Link href="/games/speed-geography" className="hover:text-primary transition-colors">
                  60-Second Speed Run
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Regional Maps */}
          <div className="space-y-2.5">
            <h4 className="font-serif text-sm font-bold uppercase tracking-wider text-foreground">
              Regional Maps
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link href="/countries" className="hover:text-primary transition-colors">
                  World Countries (195+)
                </Link>
              </li>
              <li>
                <Link href="/us-states" className="hover:text-primary transition-colors">
                  United States (50 States)
                </Link>
              </li>
              <li>
                <Link href="/india-states" className="hover:text-primary transition-colors">
                  India States & UTs (36)
                </Link>
              </li>
              <li>
                <Link href="/geography" className="hover:text-primary transition-colors">
                  Name the States Quiz
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Legal & Portal */}
          <div className="space-y-2.5">
            <h4 className="font-serif text-sm font-bold uppercase tracking-wider text-foreground">
              Platform & Privacy
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <span className="text-primary font-medium">100% Client-Side • Free Forever</span>
              </li>
              <li>
                <span className="text-muted-foreground">Zero Account Required</span>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-primary transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-of-service" className="hover:text-primary transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/" className="text-accent hover:text-accent-hover font-medium transition-colors">
                  ← Back to All Kaizer Tools
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <span>© {new Date().getFullYear()} Kaizer Atlas. All rights reserved.</span>
          <span>Open-Source Geographic Datasets via Natural Earth & Survey Data.</span>
        </div>
      </div>
    </footer>
  );
}
