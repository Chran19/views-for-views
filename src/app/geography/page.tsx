import type { Metadata } from "next";
import Link from "next/link";
import GeographyGameContainer from "@/modules/geography/components/GeographyGameContainer";
import { DATASETS } from "@/modules/geography/data/registry";
import { Globe, Map, Sparkles, Flame, Zap, Compass, CheckCircle2, Award, Shield, BookOpen } from "lucide-react";

export const metadata: Metadata = {
  title: "World Geography Map Guessing Game — Play Free Interactive Quizzes",
  description:
    "Test your world geography knowledge with interactive map games. Identify countries, US states, and Indian states by border polygons, shape silhouettes, and distance clues.",
  keywords: [
    "geography game",
    "map guessing game",
    "guess the country",
    "world map quiz",
    "us states quiz",
    "india state map game",
    "country shape quiz",
    "daily geography challenge",
  ],
  openGraph: {
    title: "World Geography Map Guessing Game Platform",
    description:
      "Interactive map quiz platform to guess countries, states, and geographic regions. Play Daily Challenge, Speed Run, and Silhouette Quizzes.",
    url: "https://kaizer.page/geography",
    siteName: "Kaizer",
    type: "website",
  },
};

export default function GeographyPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "GeoGame — Interactive Geography Map Platform",
    "url": "https://kaizer.page/geography",
    "applicationCategory": "GameApplication",
    "operatingSystem": "All",
    "browserRequirements": "Requires JavaScript. Requires HTML5.",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD",
    },
    "description": "Free interactive geography map quiz game to guess world countries, US states, and Indian states with distance and direction clues.",
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "How do distance and direction clues work in the Geography Game?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "After each incorrect guess, the game calculates the precise great-circle geodesic distance in kilometers/miles between your guessed location and the target region, alongside an 8-point compass bearing arrow (e.g. ↘ Southeast) and whether both regions share the same continent.",
        },
      },
      {
        "@type": "Question",
        "name": "Is the Daily Geography Challenge the same for everyone worldwide?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! The Daily Challenge uses a deterministic date-based seed algorithm so every player globally receives the exact same daily puzzle on any given calendar date without requiring a login.",
        },
      },
      {
        "@type": "Question",
        "name": "What geographic datasets are available to play?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "The platform currently supports World Countries (195+ sovereign nations), United States (50 states + DC), and Indian States & Union Territories (28 states + 8 UTs), with support for continent filtering.",
        },
      },
    ],
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1200px] flex-col gap-12 px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Hero Section */}
      <section className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-bold text-indigo-400 mb-4">
          <Sparkles className="h-3.5 w-3.5" />
          <span>SEO-First Interactive Geography Engine</span>
        </div>
        <h1 className="text-3xl font-black tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          How Well Do You <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-sky-400 bg-clip-text text-transparent">Know the World?</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm text-muted-foreground sm:text-base">
          Guess countries, states, and geographic territories from interactive vector maps, shape silhouettes, and distance clues. Play the global Daily Challenge or practice regionally.
        </p>

        {/* Quick Nav Links */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/games/daily-geography"
            className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-all hover:scale-105 active:scale-95"
          >
            <Flame className="h-4 w-4" />
            <span>Play Daily Challenge</span>
          </Link>
          <Link
            href="/countries"
            className="flex items-center gap-2 rounded-2xl border border-border bg-surface px-5 py-2.5 text-sm font-bold text-foreground transition-all hover:bg-muted"
          >
            <Globe className="h-4 w-4 text-indigo-400" />
            <span>World Countries</span>
          </Link>
          <Link
            href="/us-states"
            className="flex items-center gap-2 rounded-2xl border border-border bg-surface px-5 py-2.5 text-sm font-bold text-foreground transition-all hover:bg-muted"
          >
            <Map className="h-4 w-4 text-indigo-400" />
            <span>US States</span>
          </Link>
          <Link
            href="/india-states"
            className="flex items-center gap-2 rounded-2xl border border-border bg-surface px-5 py-2.5 text-sm font-bold text-foreground transition-all hover:bg-muted"
          >
            <Compass className="h-4 w-4 text-indigo-400" />
            <span>Indian States</span>
          </Link>
        </div>
      </section>

      {/* Main Interactive Game Component */}
      <section id="game-app">
        <GeographyGameContainer showModeSelectorInitially={false} />
      </section>

      {/* Featured Game Modes Showcase */}
      <section className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-black text-foreground sm:text-3xl">
            Explore Dedicated Geography Modes
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose your favorite way to challenge your spatial knowledge
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/games/guess-country"
            className="group rounded-3xl border border-border bg-surface/80 p-6 transition-all hover:border-indigo-500/50 hover:bg-surface hover:shadow-xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <Globe className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-foreground">Guess the Country</h3>
            <p className="mt-2 text-xs text-muted-foreground">
              A country is highlighted on the world map. Enter your guess and use distance, bearing, and continent clues to find it.
            </p>
          </Link>

          <Link
            href="/games/find-country"
            className="group rounded-3xl border border-border bg-surface/80 p-6 transition-all hover:border-indigo-500/50 hover:bg-surface hover:shadow-xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400 group-hover:bg-violet-600 group-hover:text-white transition-colors">
              <Map className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-foreground">Find It on the Map</h3>
            <p className="mt-2 text-xs text-muted-foreground">
              Given a territory name, pinpoint its location on the interactive map. Distance points are awarded for precision.
            </p>
          </Link>

          <Link
            href="/games/country-shape-quiz"
            className="group rounded-3xl border border-border bg-surface/80 p-6 transition-all hover:border-indigo-500/50 hover:bg-surface hover:shadow-xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-400 group-hover:bg-sky-600 group-hover:text-white transition-colors">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-foreground">Country Shape Quiz</h3>
            <p className="mt-2 text-xs text-muted-foreground">
              Can you recognize a country purely from its isolated border silhouette with no surrounding labels?
            </p>
          </Link>

          <Link
            href="/games/us-state-quiz"
            className="group rounded-3xl border border-border bg-surface/80 p-6 transition-all hover:border-indigo-500/50 hover:bg-surface hover:shadow-xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-400 group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <Compass className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-foreground">US States Map Quiz</h3>
            <p className="mt-2 text-xs text-muted-foreground">
              Master all 50 US state borders, state capitals, regional locations, and geographic abbreviations.
            </p>
          </Link>

          <Link
            href="/games/india-state-quiz"
            className="group rounded-3xl border border-border bg-surface/80 p-6 transition-all hover:border-indigo-500/50 hover:bg-surface hover:shadow-xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <Award className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-foreground">India States & UTs Quiz</h3>
            <p className="mt-2 text-xs text-muted-foreground">
              Test your knowledge of India’s 28 states and 8 union territories, their capitals, and cultural zones.
            </p>
          </Link>

          <Link
            href="/games/speed-geography"
            className="group rounded-3xl border border-border bg-surface/80 p-6 transition-all hover:border-indigo-500/50 hover:bg-surface hover:shadow-xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400 group-hover:bg-rose-600 group-hover:text-white transition-colors">
              <Zap className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-foreground">60-Second Speed Run</h3>
            <p className="mt-2 text-xs text-muted-foreground">
              Fast-paced rapid-fire geography challenge. Identify as many locations as possible before the clock expires.
            </p>
          </Link>
        </div>
      </section>

      {/* Educational Features Section */}
      <section className="rounded-3xl border border-border/80 bg-surface/60 p-8 backdrop-blur-xl">
        <h2 className="text-2xl font-black text-foreground">Why Play Interactive Map Quizzes?</h2>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
              <BookOpen className="h-4 w-4" />
              <span>Spatial Memory Building</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Interactive map interaction creates stronger cognitive associations than rote flashcards, helping you retain geographic borders and relative global positions permanently.
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <CheckCircle2 className="h-4 w-4" />
              <span>Instant Distance Clues</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Every guess yields geodesic distance (km/mi) and 8-point compass bearing arrows so you triangulate mystery locations systematically like Wordle for geography.
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
              <Shield className="h-4 w-4" />
              <span>Zero-Login Privacy</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Your daily streak, completion history, and personal high scores are persisted privately in your local browser without needing account creation or third-party trackers.
            </p>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="space-y-4">
        <h2 className="text-2xl font-black text-foreground">Frequently Asked Questions</h2>
        <div className="space-y-3">
          <details className="rounded-2xl border border-border bg-surface p-4 transition-all">
            <summary className="cursor-pointer font-bold text-foreground text-sm sm:text-base">
              How does the answer alias system work?
            </summary>
            <p className="mt-2 text-xs text-muted-foreground sm:text-sm">
              Our normalized answer matching system handles alternate spellings, common abbreviations, and official names. For instance, &quot;USA&quot;, &quot;United States&quot;, and &quot;America&quot; all resolve to the same entity seamlessly.
            </p>
          </details>
          <details className="rounded-2xl border border-border bg-surface p-4 transition-all">
            <summary className="cursor-pointer font-bold text-foreground text-sm sm:text-base">
              Can I play on my mobile phone or tablet?
            </summary>
            <p className="mt-2 text-xs text-muted-foreground sm:text-sm">
              Yes! The interactive vector maps are fully touch-responsive with pinch-to-zoom and drag-pan gestures, optimized for seamless mobile screen layouts.
            </p>
          </details>
          <details className="rounded-2xl border border-border bg-surface p-4 transition-all">
            <summary className="cursor-pointer font-bold text-foreground text-sm sm:text-base">
              How is the Daily Challenge score calculated?
            </summary>
            <p className="mt-2 text-xs text-muted-foreground sm:text-sm">
              You earn 1,000 base points for identifying the region on your first try, 800 on your second, 600 on your third, and so on. Consecutive winning days increase your daily streak multiplier!
            </p>
          </details>
        </div>
      </section>
    </main>
  );
}
