"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

// List of common ISO 639-1 language codes
const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "it", name: "Italian" },
  { code: "pt", name: "Portuguese" },
  { code: "nl", name: "Dutch" },
  { code: "ru", name: "Russian" },
  { code: "ja", name: "Japanese" },
  { code: "zh", name: "Chinese" },
  { code: "ko", name: "Korean" },
  { code: "ar", name: "Arabic" },
  { code: "hi", name: "Hindi" },
];

// List of common ISO 3166-1 alpha-2 country codes
const COUNTRIES = [
  { code: "", name: "Default (No specific region)" },
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "CA", name: "Canada" },
  { code: "AU", name: "Australia" },
  { code: "IN", name: "India" },
  { code: "ES", name: "Spain" },
  { code: "MX", name: "Mexico" },
  { code: "FR", name: "France" },
  { code: "DE", name: "Germany" },
  { code: "IT", name: "Italy" },
  { code: "BR", name: "Brazil" },
  { code: "PT", name: "Portugal" },
  { code: "JP", name: "Japan" },
  { code: "CN", name: "China" },
];

type HreflangEntry = {
  id: string;
  url: string;
  language: string;
  country: string;
  isDefault: boolean;
};

export default function HreflangTagsTool() {
  const [entries, setEntries] = useState<HreflangEntry[]>([
    { id: "1", url: "", language: "en", country: "", isDefault: true }
  ]);
  const [generatedTags, setGeneratedTags] = useState("");
  const [copied, setCopied] = useState(false);

  const addEntry = () => {
    setEntries([
      ...entries,
      { id: Date.now().toString(), url: "", language: "es", country: "", isDefault: false }
    ]);
  };

  const removeEntry = (id: string) => {
    if (entries.length <= 1) return;
    setEntries(entries.filter(e => e.id !== id));
  };

  const updateEntry = (id: string, field: keyof HreflangEntry, value: any) => {
    setEntries(entries.map(e => {
      if (e.id === id) {
        // If we're setting this one as default, unset others
        if (field === "isDefault" && value === true) {
          return { ...e, [field]: value };
        }
        return { ...e, [field]: value };
      }
      if (field === "isDefault" && value === true) {
        return { ...e, isDefault: false };
      }
      return e;
    }));
  };

  useEffect(() => {
    let tags = "";
    
    // Make sure there are URLs filled out
    const validEntries = entries.filter(e => e.url.trim() !== "");
    if (validEntries.length === 0) {
      setGeneratedTags("");
      return;
    }

    validEntries.forEach(entry => {
      let hreflang = entry.language;
      if (entry.country) {
        hreflang += `-${entry.country}`;
      }
      
      let url = entry.url;
      if (!/^https?:\/\//i.test(url)) {
        url = "https://" + url;
      }

      tags += `<link rel="alternate" hreflang="${hreflang}" href="${url}" />\n`;
      
      if (entry.isDefault) {
        tags += `<link rel="alternate" hreflang="x-default" href="${url}" />\n`;
      }
    });

    setGeneratedTags(tags.trim());
  }, [entries]);

  const copyToClipboard = () => {
    if (!generatedTags) return;
    navigator.clipboard.writeText(generatedTags);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="Hreflang Tags Generator"
      description="Generate perfect hreflang tags to tell Google which language and regional URL it should serve to international users."
      slug="hreflang-tags"
      howToUse={[
        "Enter the URL of your default page.",
        "Select the Language and Region (optional) for that URL.",
        "Click 'Add another language variation' for your translated pages.",
        "Check the 'x-default' box next to the fallback page.",
        "Copy the generated tags and paste them into your website's <head> section."
      ]}
      features={[
        "Generates clean, exact HTML tags",
        "Includes 'x-default' support",
        "Live preview as you type",
        "Standardized ISO language and region codes"
      ]}
      faqs={[
        {
          question: "What is an hreflang tag?",
          answer: "An hreflang tag is an HTML attribute used to specify the language and geographical targeting of a webpage. It helps search engines serve the correct language version of a page to users."
        },
        {
          question: "What is x-default?",
          answer: "The 'x-default' hreflang attribute is used to specify the default or fallback page that should be shown to users whose language settings don't match any of your localized versions."
        },
        {
          question: "Can I use just a language without a region?",
          answer: "Yes, in fact, it's highly recommended. For example, using 'en' targets all English speakers worldwide. Using 'en-US' strictly targets English speakers in the United States."
        }
      ]}
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <h3 className="text-lg font-semibold text-foreground">Language Variations</h3>
            <button
              onClick={addEntry}
              className="text-sm font-medium text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Variation
            </button>
          </div>

          <div className="space-y-4">
            {entries.map((entry, index) => (
              <div key={entry.id} className="rounded-xl border border-border bg-surface p-4 shadow-sm relative group">
                {entries.length > 1 && (
                  <button
                    onClick={() => removeEntry(entry.id)}
                    className="absolute -right-2 -top-2 bg-destructive text-white rounded-full p-1 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground flex items-center justify-between">
                      <span>URL for Variation {index + 1}</span>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          checked={entry.isDefault}
                          onChange={() => updateEntry(entry.id, "isDefault", true)}
                          className="w-3.5 h-3.5 text-primary border-border focus:ring-primary"
                        />
                        <span className="text-xs text-muted-foreground">Set as x-default</span>
                      </label>
                    </label>
                    <input
                      type="url"
                      value={entry.url}
                      onChange={(e) => updateEntry(entry.id, "url", e.target.value)}
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                      placeholder={`https://example.com/${entry.language}/page`}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1 block text-sm font-medium text-foreground">Language</label>
                      <select
                        value={entry.language}
                        onChange={(e) => updateEntry(entry.id, "language", e.target.value)}
                        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        {LANGUAGES.map(lang => (
                          <option key={lang.code} value={lang.code}>{lang.name} ({lang.code})</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-foreground">Region (Optional)</label>
                      <select
                        value={entry.country}
                        onChange={(e) => updateEntry(entry.id, "country", e.target.value)}
                        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        {COUNTRIES.map(country => (
                          <option key={country.code} value={country.code}>{country.name} {country.code ? `(${country.code})` : ""}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="sticky top-6 rounded-xl border border-border bg-surface p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4 border-b border-border pb-2">
              <h3 className="font-semibold text-foreground">Generated Tags</h3>
              <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded">&lt;head&gt;</span>
            </div>
            
            <div className={`p-4 rounded-xl border ${generatedTags ? "border-primary/50 bg-primary/5" : "border-border bg-muted/30"} min-h-[250px] overflow-x-auto`}>
              {generatedTags ? (
                <pre className="text-foreground font-mono text-xs leading-relaxed">
                  {generatedTags}
                </pre>
              ) : (
                <span className="text-muted-foreground text-sm italic">
                  Enter URLs on the left to generate your hreflang tags...
                </span>
              )}
            </div>

            <div className="mt-6">
              <button
                onClick={copyToClipboard}
                disabled={!generatedTags}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {copied ? (
                  <>
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Copied to Clipboard!
                  </>
                ) : (
                  <>
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                    </svg>
                    Copy HTML Tags
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
