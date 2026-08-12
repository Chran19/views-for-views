"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "./ThemeProvider";
import { tools, categories, getToolsByCategory } from "@/lib/tools";
import KaizerLogo from "@/components/KaizerLogo";

import GeographyHeader from "@/modules/geography/components/GeographyHeader";

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  
  const isGeographyRoute =
    pathname === "/geography" ||
    pathname.startsWith("/countries") ||
    pathname.startsWith("/us-states") ||
    pathname.startsWith("/india-states") ||
    pathname.startsWith("/games/");

  if (isGeographyRoute) {
    return <GeographyHeader />;
  }
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toolsDropdownOpen, setToolsDropdownOpen] = useState(false);
  const [openCategories, setOpenCategories] = useState<string[]>([]);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Close search results when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchResults = searchQuery.trim() === "" 
    ? [] 
    : tools.filter(t => 
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        t.keywords.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()))
      ).slice(0, 8); // Show top 8 results

  const toggleCategory = (category: string) => {
    setOpenCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const isActive = (path: string) => pathname === path;

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/80 backdrop-blur-xl">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-4">
          
          {/* Logo & Desktop Nav */}
          <div className="flex items-center gap-8">
            <Link
              href="/"
              className="flex items-center gap-2 text-xl font-bold text-foreground no-underline hover:opacity-80 shrink-0"
            >
              <KaizerLogo className="h-8 w-auto" />
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              <Link
                href="/"
                className={`rounded-lg px-3 py-2 text-sm font-medium no-underline transition-colors ${
                  isActive("/") 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                Home
              </Link>
              <Link
                href="/geography"
                className={`rounded-lg px-3 py-2 text-sm font-bold no-underline transition-colors flex items-center gap-1.5 ${
                  isActive("/geography") || pathname.startsWith("/countries") || pathname.startsWith("/us-states") || pathname.startsWith("/india-states")
                    ? "bg-indigo-500/15 text-indigo-400" 
                    : "text-indigo-400/90 hover:bg-indigo-500/10 hover:text-indigo-400"
                }`}
              >
                <span>🌍 Geography</span>
              </Link>
              <Link
                href="/about"
                className={`rounded-lg px-3 py-2 text-sm font-medium no-underline transition-colors ${
                  isActive("/about") 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                About
              </Link>
              <Link
                href="/contact"
                className={`rounded-lg px-3 py-2 text-sm font-medium no-underline transition-colors ${
                  isActive("/contact") 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                Contact
              </Link>
              <Link
                href="/privacy-policy"
                className={`rounded-lg px-3 py-2 text-sm font-medium no-underline transition-colors ${
                  isActive("/privacy-policy") 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                Privacy
              </Link>
              <Link
                href="/terms-of-service"
                className={`rounded-lg px-3 py-2 text-sm font-medium no-underline transition-colors ${
                  isActive("/terms-of-service") 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                Terms
              </Link>

              {/* Tools Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setToolsDropdownOpen(true)}
                onMouseLeave={() => setToolsDropdownOpen(false)}
              >
                <button
                  className={`flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    toolsDropdownOpen || pathname !== "/" 
                      ? "text-foreground" 
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                  onClick={() => setToolsDropdownOpen(!toolsDropdownOpen)}
                  aria-expanded={toolsDropdownOpen}
                >
                  Tools
                  <svg
                    className={`h-4 w-4 transition-transform ${toolsDropdownOpen ? "rotate-180" : ""}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {toolsDropdownOpen && (
                  <div className="absolute left-0 top-full mt-1 w-[600px] rounded-xl border border-border bg-surface p-4 shadow-xl max-h-[75vh] overflow-y-auto">
                    <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                      {categories.map((cat) => (
                        <div key={cat} className="space-y-2">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground border-b border-border pb-1">
                            {cat}
                          </h3>
                          <div className="space-y-0.5">
                            {getToolsByCategory(cat).map((tool) => (
                              <Link
                                key={tool.slug}
                                href={`/${tool.slug}`}
                                className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm no-underline transition-colors ${
                                  isActive(`/${tool.slug}`) 
                                    ? "bg-primary/10 text-primary font-medium" 
                                    : "text-foreground hover:bg-muted"
                                }`}
                                onClick={() => setToolsDropdownOpen(false)}
                              >
                                <span className="text-base flex-shrink-0 opacity-80">{tool.icon}</span>
                                <span className="truncate">{tool.name}</span>
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </nav>
          </div>

          {/* Right side: Search & Theme & Mobile Toggle */}
          <div className="flex items-center gap-2 flex-1 justify-end">
            
            {/* Global Search Bar */}
            <div className="relative max-w-sm w-full hidden sm:block" ref={searchRef}>
              <div className="relative flex items-center">
                <svg className="absolute left-3 h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search tools..."
                  className="h-9 w-full rounded-full border border-border bg-muted/50 pl-9 pr-4 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all placeholder:text-muted-foreground"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                />
              </div>

              {/* Search Results Dropdown */}
              {isSearchFocused && searchQuery.trim() !== "" && (
                <div className="absolute right-0 top-full mt-2 w-full min-w-[300px] rounded-xl border border-border bg-surface py-2 shadow-xl">
                  {searchResults.length > 0 ? (
                    <div className="max-h-[60vh] overflow-y-auto px-2 space-y-1">
                      {searchResults.map((tool) => (
                        <Link
                          key={tool.slug}
                          href={`/${tool.slug}`}
                          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-muted"
                          onClick={() => {
                            setIsSearchFocused(false);
                            setSearchQuery("");
                          }}
                        >
                          <span className="flex h-8 w-8 items-center justify-center rounded bg-muted text-lg">
                            {tool.icon}
                          </span>
                          <div className="flex flex-col">
                            <span className="font-medium">{tool.name}</span>
                            <span className="text-xs text-muted-foreground truncate">{tool.shortDescription}</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="px-4 py-6 text-center text-sm text-muted-foreground">
                      No tools found for &quot;{searchQuery}&quot;
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            >
              {theme === "light" ? (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              )}
            </button>

            {/* Mobile menu button */}
            <button
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-border pb-6 md:hidden max-h-[85vh] overflow-y-auto">
            {/* Mobile Search */}
            <div className="px-3 pt-4 pb-2">
              <div className="relative flex items-center">
                <svg className="absolute left-3 h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search tools..."
                  className="h-10 w-full rounded-lg border border-border bg-muted/50 pl-10 pr-4 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1 px-3 pt-2">
              <Link
                href="/"
                className={`block rounded-lg px-3 py-2.5 text-sm font-medium no-underline transition-colors ${
                  isActive("/") 
                    ? "bg-primary/10 text-primary" 
                    : "text-foreground hover:bg-muted"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                href="/geography"
                className={`block rounded-lg px-3 py-2.5 text-sm font-bold no-underline transition-colors ${
                  isActive("/geography") || pathname.startsWith("/countries") || pathname.startsWith("/us-states") || pathname.startsWith("/india-states")
                    ? "bg-indigo-500/15 text-indigo-400" 
                    : "text-indigo-400 hover:bg-indigo-500/10"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                🌍 Geography Map Games
              </Link>
              <Link
                href="/about"
                className={`block rounded-lg px-3 py-2.5 text-sm font-medium no-underline transition-colors ${
                  isActive("/about") 
                    ? "bg-primary/10 text-primary" 
                    : "text-foreground hover:bg-muted"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                About
              </Link>
              <Link
                href="/contact"
                className={`block rounded-lg px-3 py-2.5 text-sm font-medium no-underline transition-colors ${
                  isActive("/contact") 
                    ? "bg-primary/10 text-primary" 
                    : "text-foreground hover:bg-muted"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Contact
              </Link>
              <Link
                href="/privacy-policy"
                className={`block rounded-lg px-3 py-2.5 text-sm font-medium no-underline transition-colors ${
                  isActive("/privacy-policy") 
                    ? "bg-primary/10 text-primary" 
                    : "text-foreground hover:bg-muted"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Privacy
              </Link>
              <Link
                href="/terms-of-service"
                className={`block rounded-lg px-3 py-2.5 text-sm font-medium no-underline transition-colors ${
                  isActive("/terms-of-service") 
                    ? "bg-primary/10 text-primary" 
                    : "text-foreground hover:bg-muted"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Terms
              </Link>
              
              <div className="mt-4 mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground px-3">
                Tools
              </div>

              {/* Mobile Accordions */}
              {searchQuery.trim() !== "" ? (
                // Search Mode in Mobile Menu
                <div className="space-y-1">
                  {searchResults.length > 0 ? (
                    searchResults.map((tool) => (
                      <Link
                        key={tool.slug}
                        href={`/${tool.slug}`}
                        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-muted"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          setSearchQuery("");
                        }}
                      >
                        <span className="flex h-7 w-7 items-center justify-center rounded bg-muted text-base">
                          {tool.icon}
                        </span>
                        <span className="font-medium">{tool.name}</span>
                      </Link>
                    ))
                  ) : (
                    <div className="px-4 py-4 text-sm text-muted-foreground">
                      No tools found.
                    </div>
                  )}
                </div>
              ) : (
                // Accordion Mode in Mobile Menu
                <div className="space-y-2">
                  {categories.map((cat) => {
                    const isOpen = openCategories.includes(cat);
                    const toolsInCat = getToolsByCategory(cat);
                    const hasActiveTool = toolsInCat.some(t => isActive(`/${t.slug}`));
                    
                    return (
                      <div key={cat} className="rounded-lg border border-border bg-surface/50 overflow-hidden">
                        <button
                          onClick={() => toggleCategory(cat)}
                          className={`flex w-full items-center justify-between px-4 py-3 text-sm font-medium ${
                            hasActiveTool && !isOpen ? "text-primary" : "text-foreground"
                          }`}
                        >
                          {cat}
                          <svg
                            className={`h-4 w-4 transition-transform text-muted-foreground ${isOpen ? "rotate-180" : ""}`}
                            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                        
                        {isOpen && (
                          <div className="bg-muted/30 px-2 pb-3 pt-1 space-y-1">
                            {toolsInCat.map((tool) => (
                              <Link
                                key={tool.slug}
                                href={`/${tool.slug}`}
                                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                                  isActive(`/${tool.slug}`)
                                    ? "bg-primary/10 text-primary font-medium"
                                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                }`}
                                onClick={() => setMobileMenuOpen(false)}
                              >
                                <span className="opacity-80">{tool.icon}</span>
                                {tool.name}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
