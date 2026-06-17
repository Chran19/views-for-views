"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function PxToRemTool() {
  const [baseSize, setBaseSize] = useState<number | string>(16);
  const [pxValue, setPxValue] = useState<number | string>(16);
  const [remValue, setRemValue] = useState<number | string>(1);
  
  const [copied, setCopied] = useState("");

  const handlePxChange = (val: string) => {
    setPxValue(val);
    const numPx = parseFloat(val);
    const numBase = typeof baseSize === 'string' ? parseFloat(baseSize) : baseSize;
    if (!isNaN(numPx) && !isNaN(numBase) && numBase > 0) {
      setRemValue(parseFloat((numPx / numBase).toFixed(4)));
    } else {
      setRemValue("");
    }
  };

  const handleRemChange = (val: string) => {
    setRemValue(val);
    const numRem = parseFloat(val);
    const numBase = typeof baseSize === 'string' ? parseFloat(baseSize) : baseSize;
    if (!isNaN(numRem) && !isNaN(numBase) && numBase > 0) {
      setPxValue(parseFloat((numRem * numBase).toFixed(2)));
    } else {
      setPxValue("");
    }
  };

  const handleBaseChange = (val: string) => {
    setBaseSize(val);
    const numBase = parseFloat(val);
    const numPx = typeof pxValue === 'string' ? parseFloat(pxValue) : pxValue;
    if (!isNaN(numPx) && !isNaN(numBase) && numBase > 0) {
      setRemValue(parseFloat((numPx / numBase).toFixed(4)));
    }
  };

  const copyValue = (val: string, type: string) => {
    navigator.clipboard.writeText(val);
    setCopied(type);
    setTimeout(() => setCopied(""), 1500);
  };

  // Generate a quick conversion table
  const tableValues = [8, 12, 14, 16, 18, 20, 24, 32, 40, 48, 64, 80, 96];

  return (
    <ToolLayout
      title="Pixel to REM Converter"
      description="Instantly convert Pixel (px) values to REM values based on your project's root font size. Essential for responsive web design."
      slug="pixel-to-rem"
      howToUse={[
        "Set your base root font size (default is usually 16px).",
        "Enter a Pixel value to automatically calculate the REM equivalent.",
        "Alternatively, enter a REM value to see how many Pixels it equals.",
        "Use the quick-reference table for standard UI scales."
      ]}
      features={[
        "Bi-directional conversion (PX to REM, REM to PX)",
        "Adjustable base root font size",
        "Auto-generated quick reference table",
        "Click to copy CSS values instantly"
      ]}
      faqs={[
        {
          question: "What is a REM unit in CSS?",
          answer: "REM stands for 'Root EM'. It is a relative CSS unit calculated based on the font-size of the root element (<html>). This makes it highly flexible for responsive design and accessibility."
        },
        {
          question: "Why use REM instead of Pixels?",
          answer: "Using REM allows your site's layout and typography to scale dynamically based on the user's browser settings. If a visually impaired user increases their default browser font size, REM units will scale up proportionately, whereas hardcoded Pixels will not."
        },
        {
          question: "What is the standard base size?",
          answer: "Almost all modern web browsers default their root font size to 16px. Unless you have explicitly changed it on the <html> tag in your CSS, you should leave the base size at 16px."
        }
      ]}
    >
      <div className="grid gap-8 lg:grid-cols-12 max-w-5xl mx-auto">
        <div className="lg:col-span-6 space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
            
            <div className="mb-8">
              <label className="block text-sm font-semibold text-foreground mb-2">Base Root Font-Size</label>
              <div className="relative">
                <input
                  type="number"
                  value={baseSize}
                  onChange={(e) => handleBaseChange(e.target.value)}
                  className="w-full rounded-xl border border-border bg-muted/50 px-4 py-3 text-lg font-medium focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <div className="absolute inset-y-0 right-4 flex items-center text-muted-foreground font-mono">
                  px
                </div>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">The default font-size of the &lt;html&gt; element (standard is 16px).</p>
            </div>

            <div className="space-y-6 relative pb-6 border-b border-border">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-semibold text-foreground">Pixels (px)</label>
                  {pxValue && (
                    <button 
                      onClick={() => copyValue(`${pxValue}px`, 'px')}
                      className="text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                    >
                      {copied === 'px' ? 'Copied!' : 'Copy'}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type="number"
                    value={pxValue}
                    onChange={(e) => handlePxChange(e.target.value)}
                    className="w-full rounded-xl border-2 border-border bg-background px-4 py-4 text-2xl font-bold text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="0"
                  />
                  <div className="absolute inset-y-0 right-4 flex items-center text-muted-foreground font-mono font-bold text-lg pointer-events-none">
                    px
                  </div>
                </div>
              </div>

              {/* Conversion Icon */}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-muted-foreground shadow-sm z-10">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                </svg>
              </div>

              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-semibold text-foreground">REM</label>
                  {remValue && (
                    <button 
                      onClick={() => copyValue(`${remValue}rem`, 'rem')}
                      className="text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                    >
                      {copied === 'rem' ? 'Copied!' : 'Copy'}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type="number"
                    value={remValue}
                    onChange={(e) => handleRemChange(e.target.value)}
                    className="w-full rounded-xl border-2 border-primary/50 bg-primary/5 px-4 py-4 text-2xl font-bold text-primary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="0"
                  />
                  <div className="absolute inset-y-0 right-4 flex items-center text-primary/60 font-mono font-bold text-lg pointer-events-none">
                    rem
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-6 bg-muted/50 rounded-lg p-4 text-sm text-center text-muted-foreground">
              Calculation: <span className="font-mono text-foreground font-medium">{pxValue || 0}px</span> ÷ <span className="font-mono text-foreground font-medium">{baseSize || 16}px</span> = <span className="font-mono text-primary font-bold">{remValue || 0}rem</span>
            </div>

          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm sticky top-6">
            <div className="bg-muted/50 px-6 py-4 border-b border-border">
              <h3 className="font-semibold text-foreground">Quick Reference Table</h3>
              <p className="text-xs text-muted-foreground mt-1">Based on {baseSize || 16}px root size</p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-background border-b border-border">
                  <tr>
                    <th className="px-6 py-3 font-medium">Pixels (px)</th>
                    <th className="px-6 py-3 font-medium">REM</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {tableValues.map((px) => {
                    const numBase = typeof baseSize === 'string' ? parseFloat(baseSize) : baseSize;
                    const rem = isNaN(numBase) || numBase <= 0 ? 0 : parseFloat((px / numBase).toFixed(4));
                    return (
                      <tr key={px} className="hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-3 font-mono text-foreground">{px}px</td>
                        <td className="px-6 py-3 font-mono text-primary font-medium">{rem}rem</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
