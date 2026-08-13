import type { Metadata } from "next";
import Link from "next/link";
import GeographyGameContainer from "@/modules/geography/components/GeographyGameContainer";
import { Globe, ArrowRight, HelpCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Guess the Country on a Map — Free Geography Map Game",
  description:
    "Play the Guess the Country quiz game. A country is highlighted on the world map; type your guess and receive instant distance, direction, and continent clues.",
  keywords: ["guess the country", "map quiz", "world geography guessing game", "country locator game"],
  openGraph: {
    title: "Guess the Country on a Map — Geography Quiz",
    description: "Can you name the highlighted country on the map? Test your world geography skills with distance clues.",
    url: "https://kaizer.page/games/guess-country",
  },
};

export default function GuessCountryPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Quiz",
    "name": "Guess the Country Map Quiz",
    "description": "Interactive map quiz where users guess highlighted world countries using distance and bearing feedback.",
    "educationalLevel": "Beginner to Advanced",
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1200px] flex-col gap-10 px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="text-center">
        <nav className="mb-3 text-xs font-semibold text-muted-foreground">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/geography" className="hover:text-foreground">Geography</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">Guess the Country</span>
        </nav>
        <h1 className="text-3xl font-black text-foreground sm:text-5xl">
          Guess the Country <span className="text-indigo-400">on a Map</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground">
          A mystery country is highlighted on the interactive vector map. Type your guess to see distance and direction clues.
        </p>
      </section>

      <section>
        <GeographyGameContainer
          initialDatasetId="world-countries"
          initialMode="guess-map"
          allowedDatasets={["world-countries"]}
          allowedModes={["guess-map", "find-map", "name-all", "shape-quiz", "speed-run", "daily"]}
          showContinentFilter={true}
        />
      </section>
    </main>
  );
}
