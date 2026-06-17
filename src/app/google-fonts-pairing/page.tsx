"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

const PAIRINGS = [
  { id: 1, title: "Playfair Display", body: "Source Sans Pro" },
  { id: 2, title: "Merriweather", body: "Open Sans" },
  { id: 3, title: "Montserrat", body: "Merriweather" },
  { id: 4, title: "Oswald", body: "EB Garamond" },
  { id: 5, title: "Roboto", body: "Roboto" },
  { id: 6, title: "Lora", body: "Inter" },
  { id: 7, title: "Work Sans", body: "Open Sans" },
  { id: 8, title: "Space Grotesk", body: "Inter" },
];

export default function GoogleFontsPairingTool() {
  const [selectedPairing, setSelectedPairing] = useState(PAIRINGS[0]);
  const [customText, setCustomText] = useState("");

  useEffect(() => {
    // Load the fonts from Google Fonts dynamically
    const link = document.createElement("link");
    link.href = `https://fonts.googleapis.com/css2?family=${selectedPairing.title.replace(/ /g, '+')}:wght@400;600;700&family=${selectedPairing.body.replace(/ /g, '+')}:wght@400;500;600&display=swap`;
    link.rel = "stylesheet";
    document.head.appendChild(link);

    return () => {
      document.head.removeChild(link);
    };
  }, [selectedPairing]);

  const cssImport = `@import url('https://fonts.googleapis.com/css2?family=${selectedPairing.title.replace(/ /g, '+')}:wght@400;700&family=${selectedPairing.body.replace(/ /g, '+')}:wght@400;500&display=swap');

h1, h2, h3 {
  font-family: '${selectedPairing.title}', serif;
}

body, p {
  font-family: '${selectedPairing.body}', sans-serif;
}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(cssImport);
    // Simple alert or toast could go here
  };

  return (
    <ToolLayout
      title="Google Fonts Pairing"
      description="Preview perfect typography combinations from Google Fonts. Find the right balance between headings and body text."
      slug="google-fonts-pairing"
      howToUse={[
        "Browse the list of curated Google Font pairings.",
        "Click on a pairing to instantly load and preview it.",
        "Type in the preview box to test your own custom text.",
        "Copy the CSS code to use the fonts directly in your project."
      ]}
      features={[
        "Hand-picked, high-quality font combinations",
        "Live interactive text preview",
        "Generates @import CSS code automatically",
        "Zero setup required"
      ]}
      faqs={[
        {
          question: "Why should I use different fonts for headings and body?",
          answer: "Using a distinct font for headings creates visual hierarchy and contrast, making your content easier to scan and more visually interesting. However, you should generally stick to a maximum of 2-3 fonts per website."
        },
        {
          question: "Are Google Fonts free to use?",
          answer: "Yes, all Google Fonts are open source and free for commercial use."
        }
      ]}
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-4">
          <h3 className="font-semibold text-foreground mb-4">Curated Pairings</h3>
          <div className="space-y-3 max-h-[600px] overflow-y-auto hide-scrollbar pr-2">
            {PAIRINGS.map(pair => (
              <button
                key={pair.id}
                onClick={() => setSelectedPairing(pair)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  selectedPairing.id === pair.id 
                    ? "border-primary bg-primary/5 ring-1 ring-primary shadow-sm" 
                    : "border-border bg-surface hover:border-primary/50 hover:bg-muted/50"
                }`}
              >
                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Heading & Body</div>
                <div className="text-lg font-bold text-foreground mb-1">{pair.title}</div>
                <div className="text-sm text-muted-foreground">{pair.body}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8 space-y-6 flex flex-col">
          <div className="rounded-2xl border border-border bg-surface shadow-sm overflow-hidden flex flex-col h-full">
            <div className="bg-muted/30 p-4 border-b border-border flex items-center justify-between">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-destructive/60"></div>
                <div className="w-3 h-3 rounded-full bg-warning/60"></div>
                <div className="w-3 h-3 rounded-full bg-success/60"></div>
              </div>
              <div className="text-xs font-mono text-muted-foreground">Live Preview</div>
            </div>
            
            <div className="p-8 sm:p-12 flex-1 bg-background">
              <div 
                className="max-w-2xl outline-none" 
                contentEditable 
                suppressContentEditableWarning
                onInput={(e) => setCustomText(e.currentTarget.textContent || "")}
              >
                <h1 
                  style={{ fontFamily: `'${selectedPairing.title}', serif` }}
                  className="text-4xl sm:text-5xl font-bold text-foreground mb-6 leading-tight tracking-tight"
                >
                  {customText ? (customText.split(' ')[0] || "Typography") : "Designing with Typography"}
                </h1>
                
                <h2 
                  style={{ fontFamily: `'${selectedPairing.title}', serif` }}
                  className="text-2xl font-semibold text-foreground mb-4"
                >
                  The art of arranging type
                </h2>
                
                <p 
                  style={{ fontFamily: `'${selectedPairing.body}', sans-serif` }}
                  className="text-lg text-muted-foreground leading-relaxed mb-6"
                >
                  {customText || "Good typography is like a good user interface: it is almost invisible. When the pairing is right, the reader is drawn into the content without being distracted by the letterforms themselves. We've selected these pairings to provide maximum readability and aesthetic appeal."}
                </p>

                <p 
                  style={{ fontFamily: `'${selectedPairing.body}', sans-serif` }}
                  className="text-base text-muted-foreground leading-relaxed"
                >
                  Notice how the heading font ({selectedPairing.title}) commands attention, while the body font ({selectedPairing.body}) provides a comfortable, highly legible reading experience for longer paragraphs. Click here to edit this text and see how your own content looks!
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4 border-b border-border pb-2">
              <h3 className="font-semibold text-foreground">CSS Usage</h3>
              <button
                onClick={copyToClipboard}
                className="text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded-lg transition-colors"
              >
                Copy Code
              </button>
            </div>
            
            <pre className="p-4 rounded-xl border border-border/50 bg-muted/30 text-xs font-mono overflow-auto text-foreground whitespace-pre-wrap">
              {cssImport}
            </pre>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
