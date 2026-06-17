"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function GlassmorphismTool() {
  const [blur, setBlur] = useState(10);
  const [transparency, setTransparency] = useState(25);
  const [outline, setOutline] = useState(10);
  const [color, setColor] = useState("#ffffff");
  
  const [cssCode, setCssCode] = useState("");
  const [copied, setCopied] = useState(false);

  // Convert hex to rgba string
  const hexToRgba = (hex: string, alpha: number) => {
    let r = 0, g = 0, b = 0;
    if (hex.length === 4) {
      r = parseInt(hex[1] + hex[1], 16);
      g = parseInt(hex[2] + hex[2], 16);
      b = parseInt(hex[3] + hex[3], 16);
    } else if (hex.length === 7) {
      r = parseInt(hex.substring(1, 3), 16);
      g = parseInt(hex.substring(3, 5), 16);
      b = parseInt(hex.substring(5, 7), 16);
    }
    return `rgba(${r}, ${g}, ${b}, ${alpha / 100})`;
  };

  useEffect(() => {
    const bgColor = hexToRgba(color, transparency);
    const borderColor = hexToRgba(color, outline);
    
    const css = `.glass-panel {
  background: ${bgColor};
  backdrop-filter: blur(${blur}px);
  -webkit-backdrop-filter: blur(${blur}px);
  border: 1px solid ${borderColor};
  border-radius: 16px;
  box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
}`;
    setCssCode(css);
  }, [blur, transparency, outline, color]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(cssCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="Glassmorphism CSS Generator"
      description="Visually generate CSS for the popular Glassmorphism design trend. Adjust blur, transparency, and borders to create the perfect frosted glass effect."
      slug="glassmorphism-generator"
      howToUse={[
        "Adjust the Blur slider to increase or decrease the frosted glass effect.",
        "Change the Transparency to make the panel more or less opaque.",
        "Adjust the Outline (border) transparency to add a subtle 3D edge.",
        "Select a base Color (usually white or dark gray depending on theme).",
        "Copy the generated CSS code snippet."
      ]}
      features={[
        "Live interactive frosted glass preview",
        "Generates cross-browser backdrop-filter code",
        "Configurable blur, transparency, and borders",
        "One-click copy to clipboard"
      ]}
      faqs={[
        {
          question: "What is Glassmorphism?",
          answer: "Glassmorphism is a UI design trend characterized by translucent, frosted-glass-like elements. It relies heavily on background blur (backdrop-filter in CSS) to create depth."
        },
        {
          question: "Does backdrop-filter work in all browsers?",
          answer: "It is supported in almost all modern browsers. For Safari, the '-webkit-' prefix is required, which this generator automatically includes."
        }
      ]}
    >
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-6">
            <h3 className="font-semibold text-foreground border-b border-border pb-2">Glass Settings</h3>
            
            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium text-foreground">Blur Value</label>
                  <span className="text-sm text-muted-foreground">{blur}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="40"
                  value={blur}
                  onChange={(e) => setBlur(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium text-foreground">Transparency</label>
                  <span className="text-sm text-muted-foreground">{transparency}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={transparency}
                  onChange={(e) => setTransparency(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium text-foreground">Outline Opacity</label>
                  <span className="text-sm text-muted-foreground">{outline}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={outline}
                  onChange={(e) => setOutline(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Base Color</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="h-10 w-full rounded cursor-pointer border border-border"
                  />
                  <span className="text-sm text-muted-foreground font-mono uppercase">{color}</span>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Preview & Code */}
        <div className="lg:col-span-7 space-y-6 flex flex-col h-full">
          {/* Visual Preview */}
          <div className="rounded-2xl border border-border overflow-hidden relative flex items-center justify-center min-h-[400px]">
            {/* Colorful background shapes to show off the blur */}
            <div className="absolute inset-0 bg-slate-900"></div>
            <div className="absolute top-10 right-10 w-48 h-48 bg-pink-500 rounded-full mix-blend-screen filter blur-xl opacity-70 animate-pulse"></div>
            <div className="absolute bottom-10 left-10 w-64 h-64 bg-indigo-500 rounded-full mix-blend-screen filter blur-xl opacity-70 animate-pulse" style={{ animationDelay: '1s' }}></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-teal-400 rounded-full mix-blend-screen filter blur-xl opacity-50"></div>
            
            {/* The Glass Panel */}
            <div 
              className="relative z-10 p-8 sm:p-12 w-3/4 max-w-sm rounded-2xl flex flex-col gap-4 text-center transition-all duration-300"
              style={{
                background: hexToRgba(color, transparency),
                backdropFilter: `blur(${blur}px)`,
                WebkitBackdropFilter: `blur(${blur}px)`,
                border: `1px solid ${hexToRgba(color, outline)}`,
                boxShadow: `0 4px 30px rgba(0, 0, 0, 0.1)`
              }}
            >
              <div className="w-16 h-16 rounded-full mx-auto mb-2" style={{ backgroundColor: hexToRgba(color, 80) }}></div>
              <div className="h-4 w-3/4 mx-auto rounded" style={{ backgroundColor: hexToRgba(color, 60) }}></div>
              <div className="h-3 w-1/2 mx-auto rounded" style={{ backgroundColor: hexToRgba(color, 40) }}></div>
              <div className="h-10 w-full mt-4 rounded-lg" style={{ backgroundColor: hexToRgba(color, 20), border: `1px solid ${hexToRgba(color, outline)}` }}></div>
            </div>
          </div>

          {/* CSS Code */}
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm flex-1">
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
