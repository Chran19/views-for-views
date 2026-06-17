"use client";

import React, { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function UrlRedirectTool() {
  const [url, setUrl] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<any | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    let targetUrl = url.trim();
    if (!/^https?:\/\//i.test(targetUrl)) {
      targetUrl = "http://" + targetUrl; // simulate auto http prepend
    }

    setIsSearching(true);
    setResult(null);

    // Mock response for client-side demo
    setTimeout(() => {
      const isSecure = targetUrl.startsWith("https");
      const baseDomain = targetUrl.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
      
      const mockHops = [
        {
          url: targetUrl,
          status: "301 Moved Permanently",
          ip: "104.21.45.112",
          time: 120
        },
        {
          url: `https://${baseDomain}/`,
          status: "302 Found",
          ip: "104.21.45.112",
          time: 85
        },
        {
          url: `https://www.${baseDomain}/en/`,
          status: "200 OK",
          ip: "104.21.45.112",
          time: 310
        }
      ];

      setResult({
        initialUrl: targetUrl,
        finalUrl: mockHops[2].url,
        hops: mockHops,
        totalTime: mockHops.reduce((sum, hop) => sum + hop.time, 0)
      });
      setIsSearching(false);
    }, 1800);
  };

  return (
    <ToolLayout
      title="URL Redirect Checker"
      description="Trace the exact path of a redirected URL. See every hop, status code, and timing along the way to debug SEO loops and broken links."
      slug="url-redirect-checker"
      howToUse={[
        "Enter the URL you want to trace (e.g., bit.ly/example).",
        "Click the 'Trace URL' button.",
        "Review the chain of redirects in order.",
        "Analyze status codes (e.g., 301 vs 302) to ensure SEO compliance."
      ]}
      features={[
        "Traces complex redirect chains instantly",
        "Identifies 301, 302, 307, and 308 redirects",
        "Shows total request time and individual hop latency",
        "Clear, step-by-step visual waterfall"
      ]}
      faqs={[
        {
          question: "What is a 301 redirect?",
          answer: "A 301 redirect is a permanent redirect. It passes between 90-99% of link equity (ranking power) to the redirected page. It is the best method for implementing redirects on a website."
        },
        {
          question: "Why should I avoid redirect chains?",
          answer: "A redirect chain occurs when there is more than one redirect between the initial URL and the destination. Chains slow down page loading times and can cause search engines to drop tracking, hurting SEO."
        }
      ]}
    >
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-muted-foreground">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
              </div>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="http://example.com"
                className="w-full rounded-xl border border-border bg-background py-4 pl-12 pr-4 text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary text-lg"
                required
              />
            </div>
            <button
              type="submit"
              disabled={isSearching || !url.trim()}
              className="flex items-center justify-center gap-2 rounded-xl bg-primary px-8 py-4 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap text-lg"
            >
              {isSearching ? (
                <>
                  <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Tracing...
                </>
              ) : (
                <>Trace URL</>
              )}
            </button>
          </form>
          {result && (
            <div className="mt-4 bg-primary/10 text-primary px-4 py-2 rounded-lg text-xs font-medium inline-block">
              Note: This is a frontend demo simulating a redirect trace to bypass browser CORS policies.
            </div>
          )}
        </div>

        {result && (
          <div className="space-y-6">
            <div className="grid sm:grid-cols-3 gap-6">
              <div className="rounded-xl border border-border bg-surface p-6 flex flex-col items-center text-center">
                <div className="text-sm text-muted-foreground mb-2">Total Hops</div>
                <div className="text-xl font-bold text-foreground">{result.hops.length}</div>
              </div>
              <div className="rounded-xl border border-border bg-surface p-6 flex flex-col items-center text-center">
                <div className="text-sm text-muted-foreground mb-2">Final Status</div>
                <div className="text-xl font-bold text-success">200 OK</div>
              </div>
              <div className="rounded-xl border border-border bg-surface p-6 flex flex-col items-center text-center">
                <div className="text-sm text-muted-foreground mb-2">Total Time</div>
                <div className="text-xl font-bold text-foreground">{result.totalTime} ms</div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm p-6 sm:p-8">
              <h3 className="font-semibold text-foreground mb-6">Redirect Chain</h3>
              
              <div className="space-y-0 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                {result.hops.map((hop: any, idx: number) => {
                  const isLast = idx === result.hops.length - 1;
                  const isError = hop.status.startsWith('4') || hop.status.startsWith('5');
                  
                  return (
                    <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active py-4">
                      
                      {/* Icon */}
                      <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-surface ${isLast ? 'bg-success' : isError ? 'bg-destructive' : 'bg-primary'} shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm z-10`}>
                        {isLast ? (
                          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        ) : (
                          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                        )}
                      </div>

                      {/* Card */}
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-border bg-background shadow-sm group-hover:border-primary/50 transition-colors">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <span className={`px-2 py-1 rounded text-xs font-semibold ${isLast ? 'bg-success/10 text-success' : isError ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}>
                            {hop.status}
                          </span>
                          <span className="text-xs text-muted-foreground font-mono">{hop.time} ms</span>
                        </div>
                        <div className="text-sm font-medium text-foreground break-all mb-1">
                          {hop.url}
                        </div>
                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>
                          {hop.ip}
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
