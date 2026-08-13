import type { Metadata } from "next";
import Link from "next/link";
import GeographyGameContainer from "@/modules/geography/components/GeographyGameContainer";

export const metadata: Metadata = {
  title: "US State Map Quiz — Guess All 50 United States",
  description:
    "Interactive US States map quiz. Guess highlighted states across America and master US geography, state shapes, and capitals.",
  keywords: ["us state quiz", "50 states map game", "guess us state", "american map game"],
};

export default function USStateQuizPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1200px] flex-col gap-10 px-4 py-8 sm:px-6">
      <section className="text-center">
        <nav className="mb-3 text-xs font-semibold text-muted-foreground">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/geography" className="hover:text-foreground">Geography</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">US State Quiz</span>
        </nav>
        <h1 className="text-3xl font-black text-foreground sm:text-5xl">
          US State <span className="text-indigo-400">Map Quiz</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground">
          A US state is highlighted. Type the name or state abbreviation to score points.
        </p>
      </section>

      <section>
        <GeographyGameContainer
          initialDatasetId="us-states"
          initialMode="guess-map"
          allowedDatasets={["us-states"]}
          allowedModes={["guess-map", "find-map", "name-all"]}
        />
      </section>
    </main>
  );
}
