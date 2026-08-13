import type { Metadata } from "next";
import Link from "next/link";
import GeographyGameContainer from "@/modules/geography/components/GeographyGameContainer";

export const metadata: Metadata = {
  title: "Country Shape Quiz — Guess the Country by its Silhouette Outline",
  description:
    "Play the Country Shape Quiz. Identify world countries solely from their isolated boundary silhouettes with no labels or neighboring hints.",
  keywords: ["country shape quiz", "guess country by shape", "country silhouette quiz", "country outline game"],
};

export default function CountryShapeQuizPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1200px] flex-col gap-10 px-4 py-8 sm:px-6">
      <section className="text-center">
        <nav className="mb-3 text-xs font-semibold text-muted-foreground">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/geography" className="hover:text-foreground">Geography</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">Shape Quiz</span>
        </nav>
        <h1 className="text-3xl font-black text-foreground sm:text-5xl">
          Country Shape <span className="text-indigo-400">Silhouette Quiz</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground">
          Can you identify a country purely by looking at its unique perimeter outline? Test your visual geographic recall.
        </p>
      </section>

      <section>
        <GeographyGameContainer
          initialDatasetId="world-countries"
          initialMode="shape-quiz"
          allowedDatasets={["world-countries"]}
          allowedModes={["guess-map", "find-map", "name-all", "shape-quiz", "speed-run", "daily"]}
          showContinentFilter={true}
        />
      </section>
    </main>
  );
}
