import type { Metadata } from "next";
import Link from "next/link";
import GeographyGameContainer from "@/modules/geography/components/GeographyGameContainer";

export const metadata: Metadata = {
  title: "India State Map Quiz — Guess Indian States & Union Territories",
  description:
    "Test your Indian geography knowledge. Identify highlighted states and union territories across India on an interactive map.",
  keywords: ["india state quiz", "indian states map game", "guess india states", "state map of india"],
};

export default function IndiaStateQuizPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1200px] flex-col gap-10 px-4 py-8 sm:px-6">
      <section className="text-center">
        <nav className="mb-3 text-xs font-semibold text-muted-foreground">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/geography" className="hover:text-foreground">Geography</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">India State Quiz</span>
        </nav>
        <h1 className="text-3xl font-black text-foreground sm:text-5xl">
          India State <span className="text-indigo-400">Map Quiz</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground">
          Identify highlighted Indian states & union territories. Use distance clues and feedback to locate each territory.
        </p>
      </section>

      <section>
        <GeographyGameContainer
          initialDatasetId="india-states"
          initialMode="guess-map"
          allowedDatasets={["india-states"]}
          allowedModes={["guess-map", "find-map", "name-all"]}
        />
      </section>
    </main>
  );
}
