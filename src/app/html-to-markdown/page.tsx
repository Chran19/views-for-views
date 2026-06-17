"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";
import TurndownService from "turndown";

const DEFAULT_HTML = `<h1>Welcome to ToolPilot HTML Converter</h1>
<p>This tool converts your existing <strong>HTML</strong> back into clean <em>Markdown</em> syntax instantly.</p>

<h2>Features Supported</h2>
<ul>
  <li>Standard text formatting (Bold, Italic)</li>
  <li><a href="https://example.com">Links and references</a></li>
  <li>Images and Alt Text</li>
  <li>Nested Lists and Blockquotes</li>
</ul>

<h3>Code Snippets</h3>
<pre><code class="language-javascript">function hello() {
  return "world";
}</code></pre>

<blockquote>
  <p>Migrating from WordPress to a static site generator like Next.js, Hugo, or Gatsby? This tool makes converting your legacy HTML blog posts a breeze.</p>
</blockquote>
`;

export default function HtmlToMarkdownTool() {
  const [htmlInput, setHtmlInput] = useState(DEFAULT_HTML);
  const [markdownOutput, setMarkdownOutput] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Options
  const [headingStyle, setHeadingStyle] = useState<"atx" | "setext">("atx");
  const [hr, setHr] = useState("---");

  useEffect(() => {
    convert();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [htmlInput, headingStyle, hr]);

  const convert = () => {
    if (!htmlInput.trim()) {
      setMarkdownOutput("");
      setError(null);
      return;
    }

    try {
      const turndownService = new TurndownService({
        headingStyle: headingStyle,
        hr: hr,
        codeBlockStyle: "fenced",
        emDelimiter: "_"
      });

      // Attempt to convert
      const md = turndownService.turndown(htmlInput);
      setMarkdownOutput(md);
      setError(null);
    } catch (err: any) {
      setError(`Conversion Error: ${err.message || "Failed to parse HTML."}`);
      setMarkdownOutput("");
    }
  };

  const copyToClipboard = () => {
    if (!markdownOutput) return;
    navigator.clipboard.writeText(markdownOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearAll = () => {
    setHtmlInput("");
    setMarkdownOutput("");
    setError(null);
  };

  return (
    <ToolLayout
      title="HTML to Markdown Converter"
      description="Convert raw HTML code back into clean, readable Markdown syntax. Perfect for migrating legacy content to modern markdown-based platforms."
      slug="html-to-markdown"
      howToUse={[
        "Paste your HTML markup into the left text area.",
        "Adjust output settings like Heading Style (ATX vs Setext).",
        "The tool instantly converts it to Markdown on the right.",
        "Copy the resulting Markdown text to your clipboard."
      ]}
      features={[
        "Instant, secure client-side conversion",
        "Handles complex nested HTML tags",
        "Generates Github-Flavored Markdown (fenced code blocks)",
        "Configurable output styles"
      ]}
      faqs={[
        {
          question: "Why convert HTML to Markdown?",
          answer: "Many modern blogging platforms, static site generators (like Jekyll, Gatsby, or Next.js), and documentation tools prefer Markdown because it is easier to write, read, and version control than raw HTML."
        },
        {
          question: "What happens to HTML tags that Markdown doesn't support?",
          answer: "HTML elements that don't have a direct Markdown equivalent (like <div>, <span>, or complex tables in standard markdown) are either stripped of their tags (keeping the inner text) or passed through as raw HTML, depending on the parser rules."
        }
      ]}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        
        <div className="flex flex-wrap items-center justify-between gap-4 bg-surface p-4 rounded-2xl border border-border shadow-sm">
          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={clearAll}
              className="rounded-xl bg-muted/50 text-muted-foreground px-6 py-2.5 font-medium hover:bg-muted hover:text-foreground transition-colors"
            >
              Clear
            </button>
            
            <div className="h-6 w-px bg-border mx-2 hidden sm:block"></div>
            
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-foreground">Heading Style:</label>
              <select
                value={headingStyle}
                onChange={(e) => setHeadingStyle(e.target.value as any)}
                className="rounded border border-border bg-background px-2 py-1 text-sm focus:border-primary focus:outline-none"
              >
                <option value="atx">ATX (### Heading)</option>
                <option value="setext">Setext (Heading ====)</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-foreground">Horizontal Rule:</label>
              <select
                value={hr}
                onChange={(e) => setHr(e.target.value)}
                className="rounded border border-border bg-background px-2 py-1 text-sm focus:border-primary focus:outline-none"
              >
                <option value="---">Dashes (---)</option>
                <option value="***">Asterisks (***)</option>
                <option value="___">Underscores (___)</option>
              </select>
            </div>

          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive border border-destructive/20 flex items-start gap-3">
            <svg className="h-5 w-5 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-mono text-xs">{error}</span>
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Input */}
          <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm flex flex-col h-[600px]">
            <div className="bg-muted/50 px-4 py-3 border-b border-border flex items-center justify-between">
              <h3 className="font-semibold text-foreground text-sm uppercase tracking-wider">Raw HTML Input</h3>
            </div>
            <textarea
              value={htmlInput}
              onChange={(e) => setHtmlInput(e.target.value)}
              placeholder="Paste your HTML here..."
              className="flex-1 w-full bg-background p-4 text-sm font-mono text-foreground focus:outline-none resize-none leading-relaxed"
              spellCheck="false"
            />
          </div>

          {/* Output */}
          <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm flex flex-col h-[600px]">
            <div className="bg-muted/50 px-4 py-3 border-b border-border flex items-center justify-between">
              <h3 className="font-semibold text-foreground text-sm uppercase tracking-wider">Markdown Output</h3>
              <button
                onClick={copyToClipboard}
                disabled={!markdownOutput}
                className="text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {copied ? "Copied!" : "Copy Markdown"}
              </button>
            </div>
            <textarea
              readOnly
              value={markdownOutput}
              placeholder="Converted Markdown will appear here..."
              className="flex-1 w-full bg-background/50 p-4 text-sm font-mono text-foreground focus:outline-none resize-none leading-relaxed"
              spellCheck="false"
            />
          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
