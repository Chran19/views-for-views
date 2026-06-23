"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
  tools,
  categories,
  CATEGORY_ICONS,
  type ToolCategory,
  type Tool,
} from "@/lib/tools";

function ToolCard({ tool, isFavorite, onToggleFavorite }: { tool: Tool, isFavorite: boolean, onToggleFavorite: (slug: string, e: React.MouseEvent) => void }) {
  return (
    <Link
      href={`/${tool.slug}`}
      className="group relative flex flex-col rounded-2xl border border-border bg-card p-6 no-underline shadow-sm hover:border-border-hover hover:bg-card-hover hover:shadow-md transition-all"
    >
      <button
        onClick={(e) => onToggleFavorite(tool.slug, e)}
        className="absolute right-4 top-4 z-10 rounded-full p-2 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50"
        title={isFavorite ? "Remove from favorites" : "Add to favorites"}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill={isFavorite ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={isFavorite ? "text-primary scale-110" : "scale-100 hover:scale-110 transition-transform"}
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      </button>

      <div className="mb-3 flex items-center gap-3 pr-8">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-xl text-primary">
          {tool.icon}
        </span>
        <div>
          <h2 className="text-base font-semibold text-foreground line-clamp-1">
            {tool.name}
          </h2>
          <span className="text-xs text-primary/80 font-medium">
            {tool.category}
          </span>
        </div>
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground flex-grow mb-4">
        {tool.shortDescription}
      </p>
      <div className="mt-auto flex items-center text-sm font-semibold text-primary group-hover:gap-2 transition-all">
        <span>Use Tool</span>
        <svg
          className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 5l7 7-7 7"
          />
        </svg>
      </div>
    </Link>
  );
}

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<ToolCategory | "All">("All");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const saved = localStorage.getItem("kaizer_favorites");
    if (saved) {
      try {
        setFavorites(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  const toggleFavorite = (slug: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    let newFavs;
    if (favorites.includes(slug)) {
      newFavs = favorites.filter((f) => f !== slug);
    } else {
      newFavs = [...favorites, slug];
    }
    setFavorites(newFavs);
    localStorage.setItem("kaizer_favorites", JSON.stringify(newFavs));
  };

  const filtered = tools.filter((tool) => {
    const matchesSearch =
      search === "" ||
      tool.name.toLowerCase().includes(search.toLowerCase()) ||
      tool.description.toLowerCase().includes(search.toLowerCase()) ||
      tool.keywords.some((k) =>
        k.toLowerCase().includes(search.toLowerCase())
      );
    const matchesCategory =
      activeCategory === "All" || tool.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const favoriteTools = tools.filter(t => favorites.includes(t.slug));

  return (
    <main className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6">
      {/* Hero */}
      <section className="mb-12 text-center">
        <div className="mx-auto max-w-3xl">
          <h1 className="mb-4 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Free Online Tools for{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Everyday Tasks
            </span>
          </h1>
          <p className="mb-8 text-lg text-muted-foreground sm:text-xl">
            No signup. No downloads. Just open and use — all tools run instantly
            in your browser.
          </p>

          {/* Search */}
          <div className="relative mx-auto max-w-xl">
            <svg
              className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search tools..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-input-border bg-input py-3.5 pl-12 pr-4 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-shadow"
              id="tool-search"
            />
          </div>
        </div>
      </section>

      {/* Category Tabs */}
      <div className="mb-8 flex flex-wrap items-center gap-2">
        <button
          onClick={() => setActiveCategory("All")}
          className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
            activeCategory === "All"
              ? "bg-primary text-primary-foreground shadow-md"
              : "bg-muted text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
        >
          All Tools
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors flex items-center gap-2 ${
              activeCategory === cat
                ? "bg-primary text-primary-foreground shadow-md"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <span className="text-lg">{CATEGORY_ICONS[cat]}</span>
            <span>{cat}</span>
          </button>
        ))}
      </div>

      {/* Favorites Section */}
      {isClient && favoriteTools.length > 0 && activeCategory === "All" && search === "" && (
        <div className="mb-12">
          <div className="mb-4 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="text-primary">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            <h2 className="text-xl font-bold text-foreground">Your Favorites</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {favoriteTools.map((tool) => (
              <ToolCard 
                key={`fav-${tool.slug}`} 
                tool={tool} 
                isFavorite={true} 
                onToggleFavorite={toggleFavorite} 
              />
            ))}
          </div>
          <div className="my-8 border-b border-border/50"></div>
        </div>
      )}

      {/* Tool Grid */}
      <div className="mb-4 flex items-center gap-2">
        <h2 className="text-xl font-bold text-foreground">
          {search !== "" ? "Search Results" : activeCategory === "All" ? "All Tools" : activeCategory}
        </h2>
        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
          {filtered.length}
        </span>
      </div>

      {filtered.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => (
            <ToolCard 
              key={tool.slug} 
              tool={tool} 
              isFavorite={favorites.includes(tool.slug)} 
              onToggleFavorite={toggleFavorite} 
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border py-20 text-center">
          <p className="text-lg font-medium text-foreground">No tools found</p>
          <p className="text-sm text-muted-foreground mt-1">
            Try adjusting your search query or category filter.
          </p>
        </div>
      )}

      {/* SEO Content */}
      <section className="mt-16 rounded-2xl border border-border bg-card p-6 sm:p-10">
        <div className="mx-auto max-w-4xl space-y-8">
          <div>
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-foreground">
              Your Ultimate Suite of Free Online Tools
            </h2>
            <p className="text-lg leading-relaxed text-muted-foreground">
              Welcome to Kaizer, the internet&apos;s most comprehensive and privacy-focused collection of free online utilities. Whether you are a software developer looking to format JSON, a student needing a quick scientific calculator, or a writer looking to count words and characters, Kaizer provides an elegant, blazing-fast solution directly in your browser. With over 100+ specialized tools, we aim to be the only bookmark you need for everyday digital tasks.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2">
            <div>
              <h3 className="mb-3 text-xl font-bold text-foreground">
                Privacy-First, Client-Side Processing
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Unlike traditional tool websites that upload your sensitive data to remote servers, Kaizer is built on a modern architecture that processes everything <strong>locally on your device</strong>. When you use our Password Generator, Image Compressor, or Code Formatters, your data never leaves your browser. This client-side approach ensures zero latency and military-grade privacy. What happens on your device, stays on your device.
              </p>
            </div>
            <div>
              <h3 className="mb-3 text-xl font-bold text-foreground">
                Tools for Every Profession
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                We have meticulously categorized our utilities to help you find exactly what you need instantly. Our <strong>Developer Tools</strong> include encoders, formatters, and minifiers. Our <strong>Text Tools</strong> offer advanced string manipulation and analysis. We also feature comprehensive <strong>Financial Calculators</strong> for loan and investment planning, alongside high-quality <strong>Image Tools</strong> for quick conversions.
              </p>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-xl font-bold text-foreground">
              Take a Break with Classic Browser Games
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Productivity is important, but so is taking a well-deserved break. That&apos;s why Kaizer includes a curated selection of classic arcade and puzzle games. From Tetris and Snake to Wordle and 2048, our games run seamlessly in your browser with no downloads or installations required. Perfect for a quick five-minute mental reset before jumping back into work.
            </p>
          </div>

          <div className="rounded-xl bg-primary/5 border border-primary/20 p-6 mt-4">
            <h3 className="mb-2 text-lg font-bold text-foreground">
              100% Free, Forever
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Kaizer is entirely free to use. There are no hidden subscription fees, no premium tiers, and no mandatory account registrations. We believe that basic digital utilities should be accessible to everyone, everywhere, without friction. Bookmark Kaizer today and join thousands of users who have streamlined their daily workflow.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
