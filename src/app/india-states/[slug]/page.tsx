import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { INDIA_STATES } from "@/modules/geography/data/indiaStates";
import { getEntityBySlug, getDataset } from "@/modules/geography/data/registry";
import GeographyGameContainer from "@/modules/geography/components/GeographyGameContainer";
import SilhouetteViewer from "@/modules/geography/components/SilhouetteViewer";
import { Compass, ArrowRight, Sparkles } from "lucide-react";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return INDIA_STATES.map((s) => ({
    slug: s.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const state = getEntityBySlug("india-states", slug);

  if (!state) {
    return {
      title: "State Not Found",
    };
  }

  return {
    title: `Guess ${state.name} on a Map — ${state.name} Geography Quiz`,
    description: `Can you find ${state.name} (${state.code}) on an Indian map? Discover ${state.name}'s capital (${state.capital}), population (${state.population.toLocaleString()}), zone (${state.subregion}), and play the interactive state quiz.`,
    keywords: [
      `${state.name} map quiz`,
      `guess ${state.name}`,
      `${state.name} capital quiz`,
      `${state.name} state shape`,
      `india state ${state.code}`,
    ],
    openGraph: {
      title: `${state.name} Map Quiz — Indian Geography Game`,
      description: `Test your knowledge of ${state.name}. Capital: ${state.capital}, Zone: ${state.subregion}.`,
      url: `https://kaizer.page/india-states/${state.slug}`,
      siteName: "Kaizer",
    },
  };
}

export default async function IndiaStateDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const state = getEntityBySlug("india-states", slug);

  if (!state) {
    notFound();
  }

  const dataset = getDataset("india-states");

  const neighboringEntities = (state.neighbors || [])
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
        "name": "Indian States",
        "item": "https://kaizer.page/india-states",
      },
      {
        "@type": "ListItem",
        "position": 4,
        "name": state.name,
        "item": `https://kaizer.page/india-states/${state.slug}`,
      },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": `What is the capital city of ${state.name}?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `The capital city of ${state.name} is ${state.capital}.`,
        },
      },
      {
        "@type": "Question",
        "name": `Which geographic zone of India is ${state.name} in?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `${state.name} is situated in ${state.subregion}.`,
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
        <Link href="/india-states" className="hover:text-foreground">Indian States</Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{state.name}</span>
      </nav>

      {/* Header Section */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/80 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-base font-black text-indigo-400">
              {state.code}
            </div>
            <div>
              <h1 className="text-3xl font-black text-foreground sm:text-4xl">
                {state.name} <span className="text-indigo-400">Map Quiz</span>
              </h1>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Capital: <span className="font-semibold text-foreground">{state.capital}</span> •{" "}
                Zone: {state.subregion}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Game for this State */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">
            Interactive {state.name} Challenge
          </h2>
          <span className="text-xs font-semibold text-indigo-400">Pinpoint {state.name} on the map</span>
        </div>
        <GeographyGameContainer
          initialDatasetId="india-states"
          forcedTargetSlug={state.slug}
        />
      </section>

      {/* State Profile & Facts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-3xl border border-border/80 bg-surface/80 p-6 backdrop-blur-xl">
            <h2 className="text-xl font-bold text-foreground">About {state.name}</h2>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
              {state.name} ({state.code}) is situated in {state.subregion}. Its capital is {state.capital}, covering a total geographic area of {state.areaSqKm.toLocaleString()} km² with a population of approximately {state.population.toLocaleString()}.
            </p>

            {state.facts && state.facts.length > 0 && (
              <div className="mt-6 space-y-3">
                <h3 className="flex items-center gap-2 text-sm font-bold text-indigo-400">
                  <Sparkles className="h-4 w-4" />
                  <span>Geographic & Cultural Facts</span>
                </h3>
                <ul className="space-y-2">
                  {state.facts.map((fact, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-muted-foreground sm:text-sm">
                      <span className="text-indigo-400 font-bold">•</span>
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Bordering Neighboring States */}
          {neighboringEntities.length > 0 && (
            <div className="rounded-3xl border border-border/80 bg-surface/80 p-6 backdrop-blur-xl">
              <h3 className="text-lg font-bold text-foreground">
                States Bordering {state.name}
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {neighboringEntities.map((neighbor) => (
                  neighbor && (
                    <Link
                      key={neighbor.id}
                      href={`/india-states/${neighbor.slug}`}
                      className="group flex items-center justify-between rounded-2xl border border-border bg-surface p-3 transition-all hover:border-indigo-500/50 hover:bg-muted"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-indigo-400 text-xs bg-indigo-500/10 px-2 py-1 rounded-md">
                          {neighbor.code}
                        </span>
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
          <SilhouetteViewer entity={state} />

          <div className="rounded-3xl border border-border/80 bg-surface/80 p-5 backdrop-blur-xl">
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">
              State Quick Facts
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">State Capital</span>
                <span className="font-bold text-foreground">{state.capital}</span>
              </div>
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">Zone</span>
                <span className="font-bold text-foreground">{state.subregion}</span>
              </div>
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">Population</span>
                <span className="font-bold text-foreground">{state.population.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">Land Area</span>
                <span className="font-bold text-foreground">{state.areaSqKm.toLocaleString()} km²</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">State Code</span>
                <span className="font-bold text-indigo-400">{state.code}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
