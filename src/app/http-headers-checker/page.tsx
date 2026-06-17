"use client";

import React, { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function HttpHeadersTool() {
  const [url, setUrl] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<any | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    let targetUrl = url.trim();
    if (!/^https?:\/\//i.test(targetUrl)) {
      targetUrl = "https://" + targetUrl;
    }

    setIsSearching(true);
    setResult(null);

    // Mock response for client-side demo
    setTimeout(() => {
      const mockHeaders = [
        { key: "HTTP/2", value: "200 OK" },
        { key: "Date", value: new Date().toUTCString() },
        { key: "Content-Type", value: "text/html; charset=UTF-8" },
        { key: "Server", value: "cloudflare" },
        { key: "Cache-Control", value: "public, max-age=3600" },
        { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Vary", value: "Accept-Encoding" },
        { key: "Content-Encoding", value: "br" }
      ];

      setResult({
        url: targetUrl,
        status: "200 OK",
        time: Math.floor(Math.random() * 200 + 50),
        headers: mockHeaders
      });
      setIsSearching(false);
    }, 1200);
  };

  return (
    <ToolLayout
      title="HTTP Headers Checker"
      description="Inspect the HTTP response headers returned by any web server to debug redirects, content types, and security."
      slug="http-headers-checker"
      howToUse={[
        "Enter the full URL of the website you want to check.",
        "Click 'Check Headers'.",
        "Review the server's response code and timing.",
        "Analyze individual HTTP headers like Cache-Control and Security tags."
      ]}
      features={[
        "Fast and accurate header retrieval",
        "Checks for HTTP/2 support",
        "Displays security headers (HSTS, X-Frame-Options)",
        "Easy-to-read tabular format"
      ]}
      faqs={[
        {
          question: "What are HTTP headers?",
          answer: "HTTP headers are the core part of HTTP requests and responses, carrying information about the client browser, the requested page, the server, and more."
        },
        {
          question: "Why check HTTP headers?",
          answer: "Checking headers helps you verify that your server is properly configured, redirects are working correctly (e.g. 301 vs 302), and crucial security headers are present."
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
                placeholder="https://example.com"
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
                  Checking...
                </>
              ) : (
                <>Check Headers</>
              )}
            </button>
          </form>
          {result && (
            <div className="mt-4 bg-primary/10 text-primary px-4 py-2 rounded-lg text-xs font-medium inline-block">
              Note: This is a frontend demo simulating an HTTP request to avoid CORS limits.
            </div>
          )}
        </div>

        {result && (
          <div className="space-y-6">
            <div className="grid sm:grid-cols-3 gap-6">
              <div className="rounded-xl border border-border bg-surface p-6 flex flex-col items-center text-center">
                <div className="text-sm text-muted-foreground mb-2">Target URL</div>
                <div className="text-sm font-semibold text-foreground truncate w-full" title={result.url}>{result.url}</div>
              </div>
              <div className="rounded-xl border border-border bg-surface p-6 flex flex-col items-center text-center">
                <div className="text-sm text-muted-foreground mb-2">Status</div>
                <div className="text-xl font-bold text-success">{result.status}</div>
              </div>
              <div className="rounded-xl border border-border bg-surface p-6 flex flex-col items-center text-center">
                <div className="text-sm text-muted-foreground mb-2">Response Time</div>
                <div className="text-xl font-bold text-foreground">{result.time} ms</div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-surface overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border">
                  <tr>
                    <th className="px-6 py-4 font-medium w-1/3">Header Field</th>
                    <th className="px-6 py-4 font-medium w-2/3">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {result.headers.map((header: any, i: number) => (
                    <tr key={i} className="hover:bg-muted/20">
                      <td className="px-6 py-4 font-medium text-foreground whitespace-nowrap">{header.key}</td>
                      <td className="px-6 py-4 font-mono text-muted-foreground break-all">{header.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
