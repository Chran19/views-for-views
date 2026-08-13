import type { Metadata } from "next";
import Link from "next/link";
import GeographyGameContainer from "@/modules/geography/components/GeographyGameContainer";
import { INDIA_STATES } from "@/modules/geography/data/indiaStates";
import { Compass, ArrowRight, Flag, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "India States & Union Territories Map Quiz — Interactive Geography Game",
  description:
    "Play the interactive India States & UTs Map Quiz. Guess all 28 states and 8 union territories from Kashmir to Kanyakumari with instant distance feedback.",
  keywords: [
    "india states quiz",
    "india map game",
    "guess indian states",
    "indian geography quiz",
    "state capitals of india",
    "union territories of india",
  ],
  openGraph: {
    title: "India States & Union Territories Interactive Map Game",
    description:
      "Can you identify all 28 Indian States and 8 UTs on an interactive map? Test your Indian geography skills.",
    url: "https://kaizer.page/india-states",
    siteName: "Kaizer",
  },
};

export default function IndiaStatesHubPage() {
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
        "name": "Indian States",
        "item": "https://kaizer.page/india-states",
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
          <span className="text-foreground">Indian States</span>
        </nav>

        <h1 className="text-3xl font-black text-foreground sm:text-5xl">
          India States & UTs <span className="text-indigo-400">Map Quiz</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground">
          Master the geographic borders of India&apos;s 28 states and 8 union territories. Learn state capitals, zones, and cultural trivia.
        </p>
      </section>

      {/* Game App */}
      <section>
        <GeographyGameContainer
          initialDatasetId="india-states"
          initialMode="name-all"
          allowedDatasets={["india-states"]}
          allowedModes={["guess-map", "find-map", "name-all"]}
        />
      </section>

      {/* States Directory */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/80 pb-4">
          <div>
            <h2 className="text-2xl font-black text-foreground">Indian States & UTs Directory</h2>
            <p className="text-xs text-muted-foreground">
              Explore state profiles, geographic facts, neighboring borders, and dedicated quizzes.
            </p>
          </div>
          <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-400">
            {INDIA_STATES.length} States & UTs
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {INDIA_STATES.map((s) => (
            <Link
              key={s.id}
              href={`/india-states/${s.slug}`}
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
