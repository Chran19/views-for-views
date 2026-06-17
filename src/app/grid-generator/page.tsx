"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function GridGeneratorTool() {
  const [columns, setColumns] = useState(3);
  const [rows, setRows] = useState(3);
  const [colGap, setColGap] = useState(16);
  const [rowGap, setRowGap] = useState(16);
  
  const [cssCode, setCssCode] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let css = `.container {\n  display: grid;\n`;
    css += `  grid-template-columns: repeat(${columns}, 1fr);\n`;
    css += `  grid-template-rows: repeat(${rows}, 1fr);\n`;
    
    if (colGap === rowGap) {
      if (colGap > 0) css += `  gap: ${colGap}px;\n`;
    } else {
      css += `  column-gap: ${colGap}px;\n`;
      css += `  row-gap: ${rowGap}px;\n`;
    }
    
    css += `}`;
    
    setCssCode(css);
  }, [columns, rows, colGap, rowGap]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(cssCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="CSS Grid Layout Generator"
      description="Visually build complex CSS Grid layouts. Set rows, columns, and gaps to generate the perfect grid system."
      slug="grid-generator"
      howToUse={[
        "Adjust the number of columns and rows using the sliders.",
        "Set the horizontal (column) and vertical (row) gaps.",
        "Watch the live preview update instantly to reflect your grid.",
        "Copy the generated CSS code for your container element."
      ]}
      features={[
        "Interactive visual grid builder",
        "Independent column and row gap controls",
        "Uses modern repeat() syntax for clean CSS",
        "Responsive live preview"
      ]}
      faqs={[
        {
          question: "What is CSS Grid?",
          answer: "CSS Grid is a powerful two-dimensional layout system for the web. It lets you lay out elements in columns and rows, making it much easier to design complex web layouts compared to older methods like floats."
        },
        {
          question: "What does '1fr' mean?",
          answer: "The 'fr' unit represents a fraction of the available space in the grid container. Using 'repeat(3, 1fr)' means create 3 columns that each take up 1 equal fraction of the space."
        },
        {
          question: "Grid vs Flexbox?",
          answer: "Flexbox is designed for one-dimensional layouts (either a row OR a column). Grid is designed for two-dimensional layouts (rows AND columns at the same time)."
        }
      ]}
    >
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Controls */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-6">
            <h3 className="font-semibold text-foreground border-b border-border pb-2">Grid Container</h3>
            
            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium text-foreground">Columns</label>
                  <span className="text-sm text-muted-foreground">{columns}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="12"
                  value={columns}
                  onChange={(e) => setColumns(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium text-foreground">Rows</label>
                  <span className="text-sm text-muted-foreground">{rows}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="12"
                  value={rows}
                  onChange={(e) => setRows(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div className="pt-4 border-t border-border">
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium text-foreground">Column Gap</label>
                  <span className="text-sm text-muted-foreground">{colGap}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={colGap}
                  onChange={(e) => setColGap(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium text-foreground">Row Gap</label>
                  <span className="text-sm text-muted-foreground">{rowGap}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={rowGap}
                  onChange={(e) => setRowGap(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>
              
              <div className="flex justify-end">
                <button
                  onClick={() => setRowGap(colGap)}
                  className="text-xs text-primary hover:underline"
                >
                  Match Row Gap to Column
                </button>
              </div>

            </div>
          </div>
        </div>

        {/* Preview & Code */}
        <div className="lg:col-span-8 space-y-6 flex flex-col h-full">
          <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm flex flex-col h-[500px]">
            <div className="bg-muted/50 px-4 py-2 border-b border-border text-xs font-mono text-muted-foreground">
              Live Preview (.container)
            </div>
            <div 
              className="flex-1 p-6 bg-background"
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${columns}, 1fr)`,
                gridTemplateRows: `repeat(${rows}, 1fr)`,
                columnGap: `${colGap}px`,
                rowGap: `${rowGap}px`
              }}
            >
              {Array.from({ length: columns * rows }).map((_, i) => (
                <div 
                  key={i} 
                  className="bg-primary/10 border-2 border-dashed border-primary/40 text-primary font-medium flex items-center justify-center rounded-lg min-h-[40px] transition-all"
                >
                  {i + 1}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4 border-b border-border pb-2">
              <h3 className="font-semibold text-foreground">CSS Code</h3>
              <button
                onClick={copyToClipboard}
                className="text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
              >
                {copied ? "Copied!" : "Copy CSS"}
              </button>
            </div>
            
            <pre className="p-4 rounded-xl border border-border/50 bg-muted/30 text-sm font-mono overflow-auto text-foreground">
              {cssCode}
            </pre>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
