import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { WORLD_COUNTRIES } from "@/modules/geography/data/worldCountries";
import { getEntityBySlug, getDataset } from "@/modules/geography/data/registry";
import GeographyGameContainer from "@/modules/geography/components/GeographyGameContainer";
import SilhouetteViewer from "@/modules/geography/components/SilhouetteViewer";
import { Globe, MapPin, Users, Compass, Sparkles, ArrowRight, BookOpen, Layers } from "lucide-react";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return WORLD_COUNTRIES.map((c) => ({
    slug: c.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const country = getEntityBySlug("world-countries", slug);

  if (!country) {
    return {
      title: "Country Not Found",
    };
  }

  return {
    title: `Guess ${country.name} on a Map — ${country.name} Geography Quiz`,
    description: `Can you identify ${country.name} on the world map? Play the interactive ${country.name} map quiz, discover its capital (${country.capital}), population (${country.population.toLocaleString()}), and neighboring borders.`,
    keywords: [
      `${country.name} map quiz`,
      `guess ${country.name}`,
      `${country.name} geography game`,
      `${country.capital} capital quiz`,
      `${country.name} borders`,
    ],
    openGraph: {
      title: `${country.name} Map Quiz — Interactive Geography Game`,
      description: `Test your knowledge of ${country.name} (${country.flagEmoji}). Capital: ${country.capital}, Continent: ${country.continent}.`,
      url: `https://kaizer.page/countries/${country.slug}`,
      siteName: "Kaizer",
    },
  };
}

export default async function CountryDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const country = getEntityBySlug("world-countries", slug);

  if (!country) {
    notFound();
  }

  const dataset = getDataset("world-countries");

  // Lookup neighboring country entities
  const neighboringEntities = (country.neighbors || [])
    .map((neighborCode) =>
      dataset.entities.find(
        (e) => e.id.toLowerCase() === neighborCode.toLowerCase() || e.code.toLowerCase() === neighborCode.toLowerCase()
      )
    )
    .filter(Boolean);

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
      {
        "@type": "ListItem",
        "position": 4,
        "name": country.name,
        "item": `https://kaizer.page/countries/${country.slug}`,
      },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": `What is the capital city of ${country.name}?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `The capital city of ${country.name} is ${country.capital}.`,
        },
      },
      {
        "@type": "Question",
        "name": `Which continent is ${country.name} located in?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `${country.name} is situated in ${country.continent} (${country.subregion}).`,
        },
      },
      {
        "@type": "Question",
        "name": `What is the total area and population of ${country.name}?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `${country.name} covers an approximate land area of ${country.areaSqKm.toLocaleString()} square kilometers with an estimated population of ${country.population.toLocaleString()} people.`,
        },
      },
    ],
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1200px] flex-col gap-10 px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Breadcrumb Navigation */}
      <nav className="text-xs font-semibold text-muted-foreground">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/geography" className="hover:text-foreground">Geography</Link>
        <span className="mx-2">/</span>
        <Link href="/countries" className="hover:text-foreground">Countries</Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{country.name}</span>
      </nav>

      {/* Header Section */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/80 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <span className="text-4xl sm:text-5xl">{country.flagEmoji}</span>
            <div>
              <h1 className="text-3xl font-black text-foreground sm:text-4xl">
                {country.name} <span className="text-indigo-400">Map Quiz</span>
              </h1>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Capital: <span className="font-semibold text-foreground">{country.capital}</span> •{" "}
                {country.continent} ({country.subregion})
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Game Preloaded for this Country */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">
            Interactive {country.name} Quiz Challenge
          </h2>
          <span className="text-xs font-semibold text-indigo-400">Can you identify it on the map?</span>
        </div>
        <GeographyGameContainer
          initialDatasetId="world-countries"
          forcedTargetSlug={country.slug}
        />
      </section>

      {/* Country Geographic Profile & Quick Facts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2 Cols: Geographic Overview */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-3xl border border-border/80 bg-surface/80 p-6 backdrop-blur-xl">
            <h2 className="text-xl font-bold text-foreground">About {country.name}</h2>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
              {country.name} ({country.code}) is located in {country.continent}, within the {country.subregion} region. Its administrative capital is {country.capital}, and it spans a total surface area of {country.areaSqKm.toLocaleString()} km² with an estimated population of {country.population.toLocaleString()}.
            </p>

            {/* Facts List */}
            {country.facts && country.facts.length > 0 && (
              <div className="mt-6 space-y-3">
                <h3 className="flex items-center gap-2 text-sm font-bold text-indigo-400">
                  <Sparkles className="h-4 w-4" />
                  <span>Interesting Geographic Facts</span>
                </h3>
                <ul className="space-y-2">
                  {country.facts.map((fact, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-muted-foreground sm:text-sm">
                      <span className="text-indigo-400 font-bold">•</span>
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Bordering Neighboring Countries */}
          {neighboringEntities.length > 0 && (
            <div className="rounded-3xl border border-border/80 bg-surface/80 p-6 backdrop-blur-xl">
              <h3 className="text-lg font-bold text-foreground">
                Countries Bordering {country.name}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Explore neighboring nations and practice contiguous map quizzes:
              </p>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {neighboringEntities.map((neighbor) => (
                  neighbor && (
                    <Link
                      key={neighbor.id}
                      href={`/countries/${neighbor.slug}`}
                      className="group flex items-center justify-between rounded-2xl border border-border bg-surface p-3 transition-all hover:border-indigo-500/50 hover:bg-muted"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl">{neighbor.flagEmoji}</span>
                        <div>
                          <span className="text-xs font-bold text-foreground group-hover:text-indigo-400 transition-colors">
                            {neighbor.name}
                          </span>
                          <p className="text-[11px] text-muted-foreground">Capital: {neighbor.capital}</p>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all" />
                    </Link>
                  )
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Col: Silhouette & Quick Stats */}
        <div className="space-y-6">
          <SilhouetteViewer entity={country} />

          <div className="rounded-3xl border border-border/80 bg-surface/80 p-5 backdrop-blur-xl">
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">
              Quick Geography Stats
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">Capital</span>
                <span className="font-bold text-foreground">{country.capital}</span>
              </div>
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">Continent</span>
                <span className="font-bold text-foreground">{country.continent}</span>
              </div>
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">Population</span>
                <span className="font-bold text-foreground">{country.population.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">Total Area</span>
                <span className="font-bold text-foreground">{country.areaSqKm.toLocaleString()} km²</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Difficulty</span>
                <span className="font-bold uppercase text-indigo-400">{country.difficulty}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="space-y-4">
        <h2 className="text-2xl font-black text-foreground">Frequently Asked Questions</h2>
        <div className="space-y-3">
          <details className="rounded-2xl border border-border bg-surface p-4">
            <summary className="cursor-pointer font-bold text-foreground text-sm sm:text-base">
              What is the capital city of {country.name}?
            </summary>
            <p className="mt-2 text-xs text-muted-foreground sm:text-sm">
              The capital city of {country.name} is {country.capital}.
            </p>
          </details>
          <details className="rounded-2xl border border-border bg-surface p-4">
            <summary className="cursor-pointer font-bold text-foreground text-sm sm:text-base">
              Which continent is {country.name} in?
            </summary>
            <p className="mt-2 text-xs text-muted-foreground sm:text-sm">
              {country.name} is located in {country.continent}, in the {country.subregion} region.
            </p>
          </details>
          <details className="rounded-2xl border border-border bg-surface p-4">
            <summary className="cursor-pointer font-bold text-foreground text-sm sm:text-base">
              How can I practice finding {country.name} on a blank map?
            </summary>
            <p className="mt-2 text-xs text-muted-foreground sm:text-sm">
              You can play our free interactive &quot;Find on Map&quot; and &quot;Country Shape Quiz&quot; modes directly on this page to test your ability to identify {country.name} without looking at labels.
            </p>
          </details>
        </div>
      </section>
    </main>
  );
}
