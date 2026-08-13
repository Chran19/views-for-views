import type { Metadata } from "next";
import Link from "next/link";
import GeographyGameContainer from "@/modules/geography/components/GeographyGameContainer";
import { US_STATES } from "@/modules/geography/data/usStates";
import { Map, ArrowRight, Flag, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "US States Map Quiz — Guess United States Geography",
  description:
    "Interactive US States map quiz game. Identify all 50 US states on a vector map, practice state capitals, shapes, and boundaries.",
  keywords: [
    "us states quiz",
    "united states map game",
    "guess us state",
    "50 states quiz",
    "us state capitals game",
    "american geography quiz",
  ],
  openGraph: {
    title: "US States Interactive Map Quiz",
    description: "Can you name all 50 United States on an interactive map? Play free.",
    url: "https://kaizer.page/us-states",
    siteName: "Kaizer",
  },
};

export default function USStatesHubPage() {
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
        "name": "US States",
        "item": "https://kaizer.page/us-states",
      },
    ],
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1200px] flex-col gap-10 px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Header */}
      <section className="text-center">
        <nav className="mb-3 text-xs font-semibold text-muted-foreground">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/geography" className="hover:text-foreground">Geography</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">US States</span>
        </nav>

        <h1 className="text-3xl font-black text-foreground sm:text-5xl">
          United States <span className="text-indigo-400">Map Quiz</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground">
          Identify all 50 states on an accurate Albers USA vector map. Test your knowledge of state capitals, abbreviations, and neighboring borders.
        </p>
      </section>

      {/* Game App */}
      <section>
        <GeographyGameContainer
          initialDatasetId="us-states"
          initialMode="name-all"
          allowedDatasets={["us-states"]}
          allowedModes={["guess-map", "find-map", "name-all"]}
        />
      </section>

      {/* US States Directory */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/80 pb-4">
          <div>
            <h2 className="text-2xl font-black text-foreground">50 US States Directory</h2>
            <p className="text-xs text-muted-foreground">
              Select any state to view its outline, capital, population, neighboring states, and dedicated quiz.
            </p>
          </div>
          <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-400">
            {US_STATES.length} States & Territories
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {US_STATES.map((s) => (
            <Link
              key={s.id}
              href={`/us-states/${s.slug}`}
              className="group flex items-center justify-between rounded-2xl border border-border bg-surface/70 p-4 transition-all hover:border-indigo-500/50 hover:bg-surface hover:shadow-lg"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 text-xs font-bold text-indigo-400">
                  {s.code}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground group-hover:text-indigo-400 transition-colors">
                    {s.name}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Capital: <span className="text-foreground/80 font-medium">{s.capital}</span> • {s.subregion}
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
