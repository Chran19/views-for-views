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
            href="/games/guess-country"
            className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-all hover:scale-105 active:scale-95"
          >
            <Globe className="h-4 w-4" />
            <span>Play Guess Region</span>
          </Link>
          <Link
            href="/games/name-all"
            className="flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-2.5 text-sm font-bold text-emerald-400 transition-all hover:bg-emerald-500/20"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Name All (Fill Map)</span>
          </Link>
          <Link
            href="/us-states"
            className="flex items-center gap-2 rounded-2xl border border-border bg-surface px-5 py-2.5 text-sm font-bold text-foreground transition-all hover:bg-muted"
          >
            <span> US States (50)</span>
          </Link>
          <Link
            href="/india-states"
            className="flex items-center gap-2 rounded-2xl border border-border bg-surface px-5 py-2.5 text-sm font-bold text-foreground transition-all hover:bg-muted"
          >
            <span> India States (36)</span>
          </Link>
        </div>
      </section>

      {/* Main Interactive Game Component */}
      <section id="game-app">
        <GeographyGameContainer />
      </section>

      {/* Featured Game Modes Showcase */}
      <section className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-black text-foreground sm:text-3xl">
            Choose Your Favorite Way to Play
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Simple, fast, and educational geography games designed for all skill levels
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/games/guess-country"
            className="group rounded-3xl border border-border bg-surface/80 p-5 transition-all hover:border-indigo-500/50 hover:bg-surface hover:shadow-xl"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <Globe className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-foreground">1. Guess Region</h3>
            <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
              A mystery country or state is highlighted on the map. Enter your guess and follow distance & direction arrows.
            </p>
          </Link>

          <Link
            href="/games/find-country"
            className="group rounded-3xl border border-border bg-surface/80 p-5 transition-all hover:border-violet-500/50 hover:bg-surface hover:shadow-xl"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400 group-hover:bg-violet-600 group-hover:text-white transition-colors">
              <Map className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-foreground">2. Find on Map</h3>
            <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
              Given a territory name, pinpoint and click its exact boundary on the interactive vector map.
            </p>
          </Link>

          <Link
            href="/games/name-all"
            className="group rounded-3xl border border-border bg-surface/80 p-5 transition-all hover:border-emerald-500/50 hover:bg-surface hover:shadow-xl"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-foreground">3. Name All (Fill Map)</h3>
            <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
              Name all 50 US States, 36 Indian States, or World Countries from memory. Watch the map fill in with green!
            </p>
          </Link>

          <Link
            href="/games/country-shape-quiz"
            className="group rounded-3xl border border-border bg-surface/80 p-5 transition-all hover:border-sky-500/50 hover:bg-surface hover:shadow-xl"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-400 group-hover:bg-sky-600 group-hover:text-white transition-colors">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-foreground">4. Shape Quiz</h3>
            <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
              Recognize sovereign territories and states purely from their isolated boundary silhouette outlines.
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
