"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function UtmBuilderTool() {
  const [url, setUrl] = useState("");
  const [source, setSource] = useState("");
  const [medium, setMedium] = useState("");
  const [name, setName] = useState("");
  const [term, setTerm] = useState("");
  const [content, setContent] = useState("");
  
  const [generatedUrl, setGeneratedUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!url) {
      setGeneratedUrl("");
      return;
    }

    try {
      // Validate base URL (prepend https if missing for parsing)
      let baseUrl = url;
      if (!/^https?:\/\//i.test(baseUrl)) {
        baseUrl = "https://" + baseUrl;
      }
      
      const parsedUrl = new URL(baseUrl);
      
      if (source) parsedUrl.searchParams.set("utm_source", source);
      if (medium) parsedUrl.searchParams.set("utm_medium", medium);
      if (name) parsedUrl.searchParams.set("utm_campaign", name);
      if (term) parsedUrl.searchParams.set("utm_term", term);
      if (content) parsedUrl.searchParams.set("utm_content", content);

      setGeneratedUrl(parsedUrl.toString());
    } catch (e) {
      // Invalid URL
      setGeneratedUrl("Please enter a valid website URL.");
    }
  }, [url, source, medium, name, term, content]);

  const copyToClipboard = () => {
    if (!generatedUrl || generatedUrl.startsWith("Please")) return;
    navigator.clipboard.writeText(generatedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const reset = () => {
    setUrl("");
    setSource("");
    setMedium("");
    setName("");
    setTerm("");
    setContent("");
    setCopied(false);
  };

  return (
    <ToolLayout
      title="UTM Link Builder"
      description="Generate properly formatted UTM tracking links for your Google Analytics campaigns. Track where your traffic is coming from with precision."
      slug="utm-builder"
      howToUse={[
        "Enter your website's base URL.",
        "Fill in the required campaign parameters (Source, Medium, Name).",
        "Add optional parameters (Term, Content) if needed for granular tracking.",
        "Copy the generated tracking link and use it in your marketing campaigns."
      ]}
      features={[
        "Live URL preview as you type",
        "Ensures perfectly formatted parameters",
        "Automatically handles URL encoding",
        "One-click copy to clipboard"
      ]}
      faqs={[
        {
          question: "What are UTM parameters?",
          answer: "UTM parameters are short text codes added to URLs that help you track the performance of campaigns and content. When a user clicks a link with UTMs, Google Analytics records where they came from."
        },
        {
          question: "What is utm_source?",
          answer: "The source parameter identifies the specific place the traffic came from (e.g., 'google', 'newsletter', 'facebook')."
        },
        {
          question: "What is utm_medium?",
          answer: "The medium parameter identifies the marketing medium or channel (e.g., 'cpc', 'email', 'social')."
        }
      ]}
    >
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Input Form */}
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">
              Website URL <span className="text-destructive">*</span>
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
              placeholder="https://example.com/landing-page"
            />
            <p className="mt-1 text-xs text-muted-foreground">The full website URL (e.g. https://www.example.com)</p>
          </div>

          <div className="pt-4 border-t border-border/50">
            <h4 className="text-sm font-semibold text-foreground mb-4">Campaign Parameters</h4>
            
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-foreground">
                  Campaign Source <span className="text-destructive">*</span>
                </label>
                <input
                  type="text"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                  placeholder="google, newsletter, facebook"
                />
                <p className="mt-1 text-xs text-muted-foreground">The referrer (e.g. google, newsletter)</p>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-foreground">
                  Campaign Medium <span className="text-destructive">*</span>
                </label>
                <input
                  type="text"
                  value={medium}
                  onChange={(e) => setMedium(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                  placeholder="cpc, email, banner"
                />
                <p className="mt-1 text-xs text-muted-foreground">Marketing medium (e.g. cpc, email)</p>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-foreground">
                  Campaign Name <span className="text-destructive">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                  placeholder="spring_sale, product_launch"
                />
                <p className="mt-1 text-xs text-muted-foreground">Product, promo code, or slogan</p>
              </div>

              <div className="pt-2">
                <details className="group">
                  <summary className="cursor-pointer text-sm font-medium text-primary hover:text-primary/80 transition-colors list-none flex items-center gap-1 [&::-webkit-details-marker]:hidden">
                    <svg className="h-4 w-4 transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                    Show Optional Parameters
                  </summary>
                  <div className="space-y-4 pt-4 pb-2">
                    <div>
                      <label className="mb-1 block text-sm font-medium text-foreground">
                        Campaign Term
                      </label>
                      <input
                        type="text"
                        value={term}
                        onChange={(e) => setTerm(e.target.value)}
                        className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                        placeholder="running+shoes"
                      />
                      <p className="mt-1 text-xs text-muted-foreground">Identify the paid keywords</p>
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-foreground">
                        Campaign Content
                      </label>
                      <input
                        type="text"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                        placeholder="logolink, textlink"
                      />
                      <p className="mt-1 text-xs text-muted-foreground">Use to differentiate ads</p>
                    </div>
                  </div>
                </details>
              </div>
            </div>
          </div>
        </div>

        {/* Output Preview */}
        <div className="lg:pl-8 lg:border-l lg:border-border">
          <div className="sticky top-6 space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Generated URL</h3>
            
            <div className={`p-4 rounded-xl border ${generatedUrl && !generatedUrl.startsWith("Please") ? "border-primary/50 bg-primary/5" : "border-border bg-surface"} min-h-[120px] break-all`}>
              {generatedUrl ? (
                <span className={generatedUrl.startsWith("Please") ? "text-destructive text-sm" : "text-foreground font-mono text-sm leading-relaxed"}>
                  {generatedUrl}
                </span>
              ) : (
                <span className="text-muted-foreground text-sm italic">
                  Start typing to generate your UTM link...
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={copyToClipboard}
                disabled={!generatedUrl || generatedUrl.startsWith("Please")}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {copied ? (
                  <>
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Copied!
                  </>
                ) : (
                  <>
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                    </svg>
                    Copy URL
                  </>
                )}
              </button>
              <button
                onClick={reset}
                className="rounded-xl bg-muted px-4 py-3 font-semibold text-foreground hover:bg-muted/80 transition-colors"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
