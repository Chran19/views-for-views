import type { Metadata } from "next";
import Link from "next/link";
import GeographyGameContainer from "@/modules/geography/components/GeographyGameContainer";
import { WORLD_COUNTRIES } from "@/modules/geography/data/worldCountries";
import { Globe, MapPin, Search, ArrowRight, Flag, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Guess World Countries on a Map — Free Global Geography Quiz",
  description:
    "Interactive World Countries Map Quiz. Guess all 195+ countries by borders, shapes, flags, and capitals with distance and direction clues.",
  keywords: [
    "world countries quiz",
    "guess the country",
    "world map game",
    "geography country guessing",
    "country border quiz",
    "world capitals game",
  ],
  openGraph: {
    title: "World Countries Map Guessing Quiz",
    description:
      "Can you identify all world countries on an interactive map? Play free with instant feedback and distance clues.",
    url: "https://kaizer.page/countries",
    siteName: "Kaizer",
  },
};

export default function CountriesHubPage() {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://kaizer.page",
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Geography",
        "item": "https://kaizer.page/geography",
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": "Countries",
        "item": "https://kaizer.page/countries",
      },
    ],
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1200px] flex-col gap-10 px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Header Banner */}
      <section className="text-center">
        <nav className="mb-3 text-xs font-semibold text-muted-foreground">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/geography" className="hover:text-foreground">Geography</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">Countries</span>
        </nav>

        <h1 className="text-3xl font-black text-foreground sm:text-5xl">
          World Countries <span className="text-indigo-400">Map Quiz</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground">
          Test your global geographical acumen. Identify highlighted nations across Africa, Asia, Europe, North America, South America, and Oceania.
        </p>
      </section>

      {/* Game App */}
      <section>
        <GeographyGameContainer
          initialDatasetId="world-countries"
          initialMode="guess-map"
          allowedDatasets={["world-countries"]}
          allowedModes={["guess-map", "find-map", "name-all", "shape-quiz", "speed-run", "daily"]}
          showContinentFilter={true}
        />
      </section>

      {/* Explore Countries Directory */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/80 pb-4">
          <div>
            <h2 className="text-2xl font-black text-foreground">Explore Countries Directory</h2>
            <p className="text-xs text-muted-foreground">
              Select any country to view its detailed map, geographic stats, borders, and dedicated quizzes.
            </p>
          </div>
          <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-400">
            {WORLD_COUNTRIES.length} Sovereign Nations
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {WORLD_COUNTRIES.map((c) => (
            <Link
              key={c.id}
              href={`/countries/${c.slug}`}
              className="group flex items-center justify-between rounded-2xl border border-border bg-surface/70 p-4 transition-all hover:border-indigo-500/50 hover:bg-surface hover:shadow-lg"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{c.flagEmoji}</span>
                <div>
                  <h3 className="text-sm font-bold text-foreground group-hover:text-indigo-400 transition-colors">
                    {c.name}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Capital: <span className="text-foreground/80 font-medium">{c.capital}</span> • {c.continent}
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 group-hover:text-indigo-400 transition-all" />
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
