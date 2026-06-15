"use client";

import Link from "next/link";
import { useState } from "react";
import {
  tools,
  categories,
  getToolsByCategory,
  CATEGORY_ICONS,
  type ToolCategory,
} from "@/lib/tools";

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<ToolCategory | "All">(
    "All"
  );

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
              className="w-full rounded-xl border border-input-border bg-input py-3.5 pl-12 pr-4 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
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
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              activeCategory === cat
                ? "bg-primary text-primary-foreground shadow-md"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {CATEGORY_ICONS[cat]} {cat}
          </button>
        ))}
      </div>

      {/* Tool Grid */}
      {filtered.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => (
            <Link
              key={tool.slug}
              href={`/${tool.slug}`}
              className="group relative rounded-2xl border border-border bg-card p-6 no-underline shadow-sm hover:border-border-hover hover:bg-card-hover hover:shadow-md"
            >
              <div className="mb-3 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-xl">
                  {tool.icon}
                </span>
                <div>
                  <h2 className="text-base font-semibold text-foreground">
                    {tool.name}
                  </h2>
                  <span className="text-xs text-primary/80">
                    {tool.category}
                  </span>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {tool.shortDescription}
              </p>
              <div className="mt-4 flex items-center text-sm font-medium text-primary group-hover:gap-2">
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
          ))}
        </div>
      ) : (
        <div className="py-20 text-center">
          <p className="text-lg text-muted-foreground">
            No tools found matching &quot;{search}&quot;
          </p>
        </div>
      )}

      {/* SEO Content */}
      <section className="mt-16 rounded-2xl border border-border bg-card p-8">
        <h2 className="mb-4 text-2xl font-bold text-foreground">
          About ToolPilot
        </h2>
        <div className="space-y-3 text-muted-foreground">
          <p>
            ToolPilot is a collection of free online tools designed to help you
            with everyday tasks. Whether you need to count words, generate QR
            codes, create strong passwords, or format JSON data — we&apos;ve got
            you covered.
          </p>
          <p>
            All our tools are <strong>100% free</strong>,{" "}
            <strong>work offline</strong> after the first load, and require{" "}
            <strong>no sign-up or downloads</strong>. Your data never leaves your
            browser — everything is processed locally on your device.
          </p>
          <p>
            We&apos;re constantly adding new tools. Bookmark this page and check
            back regularly for updates!
          </p>
        </div>
      </section>
    </main>
  );
}
