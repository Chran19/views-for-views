import type { Metadata } from "next";
import Link from "next/link";
import GeographyGameContainer from "@/modules/geography/components/GeographyGameContainer";
import { Zap } from "lucide-react";

export const metadata: Metadata = {
  title: "60-Second Speed Run Geography Game — Rapid Map Quiz",
  description:
    "Fast-paced 60-second geography speed run. Identify as many countries and states as possible before time runs out!",
  keywords: ["geography speed run", "rapid map quiz", "60 second country game", "fast map guessing"],
};

export default function SpeedGeographyPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1200px] flex-col gap-10 px-4 py-8 sm:px-6">
      <section className="text-center">
        <nav className="mb-3 text-xs font-semibold text-muted-foreground">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/geography" className="hover:text-foreground">Geography</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">Speed Run</span>
        </nav>
        <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-1 text-xs font-bold text-rose-400 mb-3">
          <Zap className="h-3.5 w-3.5" />
          <span>60-Second Rapid Fire Challenge</span>
        </div>
        <h1 className="text-3xl font-black text-foreground sm:text-5xl">
          Speed Run <span className="text-rose-400">Geography</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground">
          Beat the clock! Guess as many territories as you can before the 60-second timer hits zero.
        </p>
      </section>

      <section>
        <GeographyGameContainer
          initialDatasetId="world-countries"
          initialMode="speed-run"
          allowedDatasets={["world-countries"]}
          allowedModes={["guess-map", "find-map", "name-all", "shape-quiz", "speed-run", "daily"]}
          showContinentFilter={true}
        />
      </section>
    </main>
  );
}
