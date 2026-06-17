"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";
import { marked } from "marked";

const DEFAULT_MARKDOWN = `# Welcome to ToolPilot Markdown Editor

This is a **live preview** markdown editor. Type on the left, and see the HTML output on the right!

## Features Supported
- **Bold** and *Italic* text
- [Links to websites](https://example.com)
- Inline \`code()\` snippets

### Code Blocks
\`\`\`javascript
function sayHello() {
  console.log("Hello, World!");
}
\`\`\`

### Lists
1. First ordered item
2. Second ordered item
   - Unordered sub-item A
   - Unordered sub-item B

> Blockquotes are also supported. They are great for highlighting important information or quotes.

---

### Tables

| Syntax | Description |
| ----------- | ----------- |
| Header | Title |
| Paragraph | Text |

![Placeholder Image](https://via.placeholder.com/150 "Placeholder Image")
`;

export default function MarkdownToHtmlTool() {
  const [markdownInput, setMarkdownInput] = useState(DEFAULT_MARKDOWN);
  const [htmlOutput, setHtmlOutput] = useState("");
  const [viewMode, setViewMode] = useState<"code" | "preview">("preview");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Parse markdown
    const parse = async () => {
      try {
        const parsed = await marked.parse(markdownInput, { async: true });
        setHtmlOutput(parsed);
      } catch (err) {
        console.error("Markdown parsing error", err);
      }
    };
    parse();
  }, [markdownInput]);

  const copyToClipboard = () => {
    if (!htmlOutput) return;
    navigator.clipboard.writeText(htmlOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearAll = () => {
    setMarkdownInput("");
  };

  return (
    <ToolLayout
      title="Markdown to HTML Converter"
      description="Convert Markdown syntax into clean HTML code instantly. Switch between raw HTML output and a live visual preview."
      slug="markdown-to-html"
      howToUse={[
        "Type or paste your Markdown text into the left pane.",
        "Toggle the right pane between 'Preview' (to see how it looks) and 'HTML' (to see the code).",
        "Click the 'Copy HTML' button to grab the generated code.",
        "Clear the editor using the Clear button to start fresh."
      ]}
      features={[
        "Live instant parsing",
        "Supports standard Markdown (Tables, Code Blocks, Links, Images)",
        "Raw HTML export",
        "Rendered visual preview"
      ]}
      faqs={[
        {
          question: "What is Markdown?",
          answer: "Markdown is a lightweight markup language that you can use to add formatting elements to plaintext text documents. It is widely used by developers for README files, documentation, and blogging."
        },
        {
          question: "Can I use HTML inside my Markdown?",
          answer: "Yes, standard Markdown parsers allow you to mix inline HTML within your Markdown text."
        }
      ]}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        
        <div className="flex flex-wrap items-center justify-between gap-4 bg-surface p-4 rounded-2xl border border-border shadow-sm">
          <div className="flex gap-2">
            <button
              onClick={clearAll}
              className="rounded-xl bg-muted/50 text-muted-foreground px-6 py-2.5 font-medium hover:bg-muted hover:text-foreground transition-colors"
            >
              Clear Editor
            </button>
          </div>
          <div className="flex bg-muted/50 rounded-lg p-1">
            <button
              onClick={() => setViewMode("preview")}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                viewMode === "preview" 
                  ? "bg-background text-foreground shadow-sm" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Visual Preview
            </button>
            <button
              onClick={() => setViewMode("code")}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                viewMode === "code" 
                  ? "bg-background text-foreground shadow-sm" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Raw HTML Code
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Input */}
          <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm flex flex-col h-[700px]">
            <div className="bg-muted/50 px-4 py-3 border-b border-border flex items-center justify-between">
              <h3 className="font-semibold text-foreground text-sm uppercase tracking-wider">Markdown Input</h3>
            </div>
            <textarea
              value={markdownInput}
              onChange={(e) => setMarkdownInput(e.target.value)}
              placeholder="Type your markdown here..."
              className="flex-1 w-full bg-background p-6 text-sm font-mono text-foreground focus:outline-none resize-none leading-relaxed"
              spellCheck="false"
            />
          </div>

          {/* Output */}
          <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm flex flex-col h-[700px]">
            <div className="bg-muted/50 px-4 py-3 border-b border-border flex items-center justify-between">
              <h3 className="font-semibold text-foreground text-sm uppercase tracking-wider">
                {viewMode === "preview" ? "Live Preview" : "HTML Output"}
              </h3>
              {viewMode === "code" && (
                <button
                  onClick={copyToClipboard}
                  className="text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded-lg transition-colors"
                >
                  {copied ? "Copied!" : "Copy HTML"}
                </button>
              )}
            </div>
            
            <div className="flex-1 w-full bg-background/50 overflow-auto relative">
              {viewMode === "code" ? (
                <textarea
                  readOnly
                  value={htmlOutput}
                  className="absolute inset-0 w-full h-full bg-transparent p-6 text-sm font-mono text-foreground focus:outline-none resize-none leading-relaxed"
                  spellCheck="false"
                />
              ) : (
                <div 
                  className="p-6 prose prose-slate dark:prose-invert max-w-none"
                  dangerouslySetInnerHTML={{ __html: htmlOutput }}
                />
              )}
            </div>
          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
