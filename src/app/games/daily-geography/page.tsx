import type { Metadata } from "next";
import Link from "next/link";
import GeographyGameContainer from "@/modules/geography/components/GeographyGameContainer";
import { Flame } from "lucide-react";

export const metadata: Metadata = {
  title: "Daily Geography Challenge — Today's Mystery Country Puzzle",
  description:
    "Play today's globally synchronized Daily Geography puzzle. Guess the mystery country with distance clues and maintain your winning daily streak.",
  keywords: ["daily geography puzzle", "daily map game", "daily country quiz", "worldle daily", "geoguess daily"],
};

export default function DailyGeographyPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1200px] flex-col gap-10 px-4 py-8 sm:px-6">
      <section className="text-center">
        <nav className="mb-3 text-xs font-semibold text-muted-foreground">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/geography" className="hover:text-foreground">Geography</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">Daily Challenge</span>
        </nav>
        <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-bold text-amber-400 mb-3">
          <Flame className="h-3.5 w-3.5" />
          <span>Global Daily Synchronized Puzzle</span>
        </div>
        <h1 className="text-3xl font-black text-foreground sm:text-5xl">
          Daily Geography <span className="text-amber-400">Challenge</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground">
          Every player around the world receives the exact same daily mystery puzzle. Solve it in as few guesses as possible and share your spoiler-free emoji grid!
        </p>
      </section>

      <section>
        <GeographyGameContainer
          initialDatasetId="world-countries"
          initialMode="daily"
          allowedDatasets={["world-countries"]}
          allowedModes={["guess-map", "find-map", "name-all", "shape-quiz", "speed-run", "daily"]}
          showContinentFilter={true}
        />
      </section>
    </main>
  );
}
