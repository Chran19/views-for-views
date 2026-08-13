import type { Metadata } from "next";
import Link from "next/link";
import GeographyGameContainer from "@/modules/geography/components/GeographyGameContainer";
import { Map, MapPin, ArrowRight, CheckCircle2, Shield, BookOpen } from "lucide-react";

export const metadata: Metadata = {
  title: "Name the States Map Quiz -- Guess US States & Indian States on a Map",
  description:
    "Interactive map quiz to name all states for USA and India. Choose a country, then guess, find, or fill the map with all its states and territories.",
  keywords: [
    "name the states quiz",
    "us states map quiz",
    "india states quiz",
    "guess the state game",
    "fill the map quiz",
    "state map game",
    "name all 50 states",
  ],
  openGraph: {
    title: "Name the States Map Quiz -- US States & Indian States",
    description:
      "Choose a country and test your knowledge of its states. Guess states by map, find them, or name all from memory.",
    url: "https://kaizer.page/geography",
    siteName: "Kaizer",
    type: "website",
  },
};

export default function GeographyPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Name the States Map Quiz",
    "url": "https://kaizer.page/geography",
    "applicationCategory": "GameApplication",
    "operatingSystem": "All",
    "browserRequirements": "Requires JavaScript. Requires HTML5.",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD",
    },
    "description": "Free interactive map quiz to name all states for USA and India with instant feedback.",
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "How does the Name the States quiz work?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Choose a country (USA or India), then pick a game mode. In 'Name All' mode, type state names from memory to fill the map green. In 'Guess the State' mode, a state is highlighted and you must identify it. In 'Find the State' mode, you're given a name and must click its location.",
        },
      },
      {
        "@type": "Question",
        "name": "Which countries and states are available?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "The quiz currently supports United States (50 states + DC) and Indian States & Union Territories (28 states + 8 UTs). More countries may be added in the future.",
        },
      },
      {
        "@type": "Question",
        "name": "Can I play on my mobile phone or tablet?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! The interactive vector maps are fully touch-responsive with pinch-to-zoom and drag-pan gestures, optimized for seamless mobile screen layouts.",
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
        <nav className="mb-4 text-xs font-semibold text-muted-foreground">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">Name the States</span>
        </nav>

        <h1 className="text-3xl font-black tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          Name the States{" "}
          <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-indigo-400 bg-clip-text text-transparent">
            Map Quiz
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm text-muted-foreground sm:text-base">
          Choose a country, then guess states by map, find them on the map, or name all from memory. Fill the entire map green to prove your mastery.
        </p>

        {/* Quick Country Jump Links */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/us-states"
            className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-all hover:scale-105 active:scale-95"
          >
            <Map className="h-4 w-4" />
            <span>US States (50)</span>
          </Link>
          <Link
            href="/india-states"
            className="flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-2.5 text-sm font-bold text-emerald-400 transition-all hover:bg-emerald-500/20"
          >
            <MapPin className="h-4 w-4" />
            <span>India States & UTs (36)</span>
          </Link>
          <Link
            href="/countries"
            className="flex items-center gap-2 rounded-2xl border border-border bg-surface px-5 py-2.5 text-sm font-bold text-foreground transition-all hover:bg-muted"
          >
            <span>Looking for countries instead?</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Main Interactive Game Component */}
      <section id="game-app">
        <GeographyGameContainer
          initialDatasetId="us-states"
          initialMode="guess-map"
          allowedDatasets={["us-states", "india-states"]}
          allowedModes={["guess-map", "find-map", "name-all"]}
        />
      </section>

      {/* Country-Specific Directory Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link
          href="/us-states"
          className="group rounded-3xl border border-border bg-surface/80 p-6 transition-all hover:border-indigo-500/50 hover:bg-surface hover:shadow-xl"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
            <Map className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-foreground">United States</h3>
          <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
            Explore all 50 states + DC. Browse each state's capital, population, area, neighboring states, and take dedicated quizzes.
          </p>
          <div className="mt-3 flex items-center gap-1 text-sm font-bold text-indigo-400">
            <span>View 50 States</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </Link>

        <Link
          href="/india-states"
          className="group rounded-3xl border border-border bg-surface/80 p-6 transition-all hover:border-emerald-500/50 hover:bg-surface hover:shadow-xl"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
            <MapPin className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-foreground">India States & Union Territories</h3>
          <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
            Master all 28 states and 8 union territories from Kashmir to Kanyakumari. Learn capitals, zones, and cultural facts.
          </p>
          <div className="mt-3 flex items-center gap-1 text-sm font-bold text-emerald-400">
            <span>View 36 States & UTs</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </Link>
      </section>

      {/* Educational Features Section */}
      <section className="rounded-3xl border border-border/80 bg-surface/60 p-8 backdrop-blur-xl">
        <h2 className="text-2xl font-black text-foreground">Why Play State Map Quizzes?</h2>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
              <BookOpen className="h-4 w-4" />
              <span>Spatial Memory Building</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Interactive map interaction creates stronger cognitive associations than rote flashcards, helping you retain state borders and relative positions permanently.
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <CheckCircle2 className="h-4 w-4" />
              <span>Instant Visual Feedback</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Every correct answer lights up green on the map instantly. Watch the map fill in as you name more states, giving you a visual sense of progress and accomplishment.
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
              <Shield className="h-4 w-4" />
              <span>Zero-Login Privacy</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Your completion history and personal high scores are persisted privately in your local browser without needing account creation or third-party trackers.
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
              Our normalized answer matching system handles alternate spellings, common abbreviations, and official names. For instance, &quot;CA&quot;, &quot;California&quot;, and &quot;Cali&quot; all resolve to the same state seamlessly.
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
              What is the difference between &quot;Name the States&quot; and &quot;World Countries Map Quiz&quot;?
            </summary>
            <p className="mt-2 text-xs text-muted-foreground sm:text-sm">
              &quot;Name the States&quot; focuses on sub-national divisions (US states, Indian states & UTs). &quot;World Countries Map Quiz&quot; focuses on identifying sovereign countries globally. Visit the <a href="/countries" className="text-indigo-400 hover:text-indigo-300 font-semibold">Countries Quiz</a> for global geography.
            </p>
          </details>
        </div>
      </section>
    </main>
  );
}
