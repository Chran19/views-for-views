"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function FlexboxGeneratorTool() {
  const [flexDirection, setFlexDirection] = useState("row");
  const [justifyContent, setJustifyContent] = useState("flex-start");
  const [alignItems, setAlignItems] = useState("stretch");
  const [flexWrap, setFlexWrap] = useState("nowrap");
  const [gap, setGap] = useState(16);
  
  const [itemCount, setItemCount] = useState(4);

  const [cssCode, setCssCode] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let css = `.container {\n  display: flex;\n`;
    if (flexDirection !== "row") css += `  flex-direction: ${flexDirection};\n`;
    if (justifyContent !== "flex-start") css += `  justify-content: ${justifyContent};\n`;
    if (alignItems !== "stretch") css += `  align-items: ${alignItems};\n`;
    if (flexWrap !== "nowrap") css += `  flex-wrap: ${flexWrap};\n`;
    if (gap > 0) css += `  gap: ${gap}px;\n`;
    css += `}`;
    
    setCssCode(css);
  }, [flexDirection, justifyContent, alignItems, flexWrap, gap]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(cssCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="CSS Flexbox Generator"
      description="Visually build CSS Flexbox layouts. Adjust alignment, direction, and spacing, then copy the CSS code."
      slug="flexbox-generator"
      howToUse={[
        "Use the controls to adjust flex-direction, justify-content, and align-items.",
        "Change the number of child items to see how wrapping behaves.",
        "Adjust the gap slider to change spacing between items.",
        "Watch the live preview update instantly.",
        "Copy the generated CSS code for your container."
      ]}
      features={[
        "Interactive, drag-free visual builder",
        "Supports row/column directions and wrapping",
        "Gap property support",
        "Clean, production-ready CSS output"
      ]}
      faqs={[
        {
          question: "What is CSS Flexbox?",
          answer: "Flexbox is a one-dimensional layout method for laying out items in rows or columns. Items flex to fill additional space and shrink to fit into smaller spaces."
        },
        {
          question: "What is the difference between justify-content and align-items?",
          answer: "justify-content aligns items along the main axis (horizontal in a row layout), while align-items aligns items along the cross axis (vertical in a row layout)."
        }
      ]}
    >
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Controls */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-6">
            <h3 className="font-semibold text-foreground border-b border-border pb-2">Flex Container</h3>
            
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">flex-direction</label>
                <select
                  value={flexDirection}
                  onChange={(e) => setFlexDirection(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="row">row</option>
                  <option value="row-reverse">row-reverse</option>
                  <option value="column">column</option>
                  <option value="column-reverse">column-reverse</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">justify-content</label>
                <select
                  value={justifyContent}
                  onChange={(e) => setJustifyContent(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="flex-start">flex-start</option>
                  <option value="flex-end">flex-end</option>
                  <option value="center">center</option>
                  <option value="space-between">space-between</option>
                  <option value="space-around">space-around</option>
                  <option value="space-evenly">space-evenly</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">align-items</label>
                <select
                  value={alignItems}
                  onChange={(e) => setAlignItems(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="stretch">stretch</option>
                  <option value="flex-start">flex-start</option>
                  <option value="flex-end">flex-end</option>
                  <option value="center">center</option>
                  <option value="baseline">baseline</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">flex-wrap</label>
                <select
                  value={flexWrap}
                  onChange={(e) => setFlexWrap(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="nowrap">nowrap</option>
                  <option value="wrap">wrap</option>
                  <option value="wrap-reverse">wrap-reverse</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium text-foreground">gap</label>
                  <span className="text-sm text-muted-foreground">{gap}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={gap}
                  onChange={(e) => setGap(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <h3 className="font-semibold text-foreground border-b border-border pb-2 mb-4">Items Settings</h3>
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-sm font-medium text-foreground">Number of Items</label>
                <span className="text-sm text-muted-foreground">{itemCount}</span>
              </div>
              <input
                type="range"
                min="1"
                max="20"
                value={itemCount}
                onChange={(e) => setItemCount(parseInt(e.target.value))}
                className="w-full accent-primary"
              />
            </div>
          </div>
        </div>

        {/* Preview & Code */}
        <div className="lg:col-span-8 space-y-6 flex flex-col h-full">
          <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm flex flex-col h-[400px]">
            <div className="bg-muted/50 px-4 py-2 border-b border-border text-xs font-mono text-muted-foreground">
              Live Preview (.container)
            </div>
            <div 
              className="flex-1 p-4 bg-background overflow-auto"
              style={{
                display: 'flex',
                flexDirection: flexDirection as any,
                justifyContent: justifyContent,
                alignItems: alignItems,
                flexWrap: flexWrap as any,
                gap: `${gap}px`
              }}
            >
              {Array.from({ length: itemCount }).map((_, i) => (
                <div 
                  key={i} 
                  className="bg-primary/20 border-2 border-primary text-primary font-bold flex items-center justify-center rounded-lg shadow-sm"
                  style={{
                    width: '80px',
                    minHeight: '80px',
                    padding: '1rem',
                  }}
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
