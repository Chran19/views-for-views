"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function SvgPatternTool() {
  const [patternType, setPatternType] = useState("dots");
  const [fgColor, setFgColor] = useState("#4f46e5");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [scale, setScale] = useState(20);
  const [opacity, setOpacity] = useState(100);

  const [svgCode, setSvgCode] = useState("");
  const [cssCode, setCssCode] = useState("");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    let path = "";
    
    if (patternType === "dots") {
      path = `<circle cx="${scale/2}" cy="${scale/2}" r="${scale/4}" fill="${fgColor}" fill-opacity="${opacity/100}" />`;
    } else if (patternType === "stripes") {
      path = `<path d="M0 0 L${scale} ${scale} M${-scale/4} ${scale*0.75} L${scale*0.25} ${scale*1.25} M${scale*0.75} ${-scale/4} L${scale*1.25} ${scale*0.25}" stroke="${fgColor}" stroke-opacity="${opacity/100}" stroke-width="${scale/4}" stroke-linecap="square" />`;
    } else if (patternType === "grid") {
      path = `<path d="M${scale} 0 L0 0 0 ${scale}" fill="none" stroke="${fgColor}" stroke-opacity="${opacity/100}" stroke-width="${scale/10}" />`;
    } else if (patternType === "cross") {
      path = `<path d="M${scale/2} 0 L${scale/2} ${scale} M0 ${scale/2} L${scale} ${scale/2}" stroke="${fgColor}" stroke-opacity="${opacity/100}" stroke-width="${scale/5}" />`;
    } else if (patternType === "triangles") {
      path = `<polygon points="${scale/2},0 ${scale},${scale} 0,${scale}" fill="${fgColor}" fill-opacity="${opacity/100}" />`;
    }

    const svgString = `<svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="pattern" width="${scale}" height="${scale}" patternUnits="userSpaceOnUse">
      ${path}
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="${bgColor}" />
  <rect width="100%" height="100%" fill="url(#pattern)" />
</svg>`;

    const dataUri = `data:image/svg+xml;utf8,${encodeURIComponent(svgString.replace(/\n/g, '').replace(/\s+/g, ' '))}`;
    
    setSvgCode(svgString);
    setCssCode(`background-color: ${bgColor};\nbackground-image: url("${dataUri}");`);
  }, [patternType, fgColor, bgColor, scale, opacity]);

  const copyCode = (type: "svg" | "css") => {
    navigator.clipboard.writeText(type === "svg" ? svgCode : cssCode);
    setCopied(type);
    setTimeout(() => setCopied(""), 2000);
  };

  const downloadSvg = () => {
    const blob = new Blob([svgCode], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pattern-${patternType}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout
      title="SVG Pattern Generator"
      description="Create beautiful, repeatable, and seamless SVG background patterns. Export the SVG file or copy the raw CSS code instantly."
      slug="svg-pattern-generator"
      howToUse={[
        "Select a pattern type (dots, stripes, grid, etc.).",
        "Choose the foreground (pattern) color and background color.",
        "Adjust the scale slider to change the pattern size.",
        "Modify the pattern opacity.",
        "Copy the generated SVG markup, CSS code, or download the SVG file directly."
      ]}
      features={[
        "Multiple pattern styles (Dots, Stripes, Grid, Cross, Triangles)",
        "Live interactive preview",
        "Generates base64 CSS background code",
        "Direct SVG file download"
      ]}
      faqs={[
        {
          question: "Why use SVG patterns over PNGs?",
          answer: "SVG patterns are vector-based, meaning they are infinitely scalable without losing quality. They also have significantly smaller file sizes compared to high-resolution PNGs."
        },
        {
          question: "How do I use the CSS code?",
          answer: "Simply paste the generated CSS code into your stylesheet for any container element (like a <div> or the <body> tag). It sets the background-color and the background-image using a base64 encoded SVG data URI."
        }
      ]}
    >
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Controls */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-6">
            <h3 className="font-semibold text-foreground border-b border-border pb-2">Pattern Settings</h3>
            
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">Pattern Style</label>
                <div className="grid grid-cols-2 gap-2">
                  {["dots", "stripes", "grid", "cross", "triangles"].map((type) => (
                    <button
                      key={type}
                      onClick={() => setPatternType(type)}
                      className={`p-2 text-center rounded-lg border transition-colors text-sm font-medium capitalize ${
                        patternType === type 
                          ? "border-primary bg-primary/10 text-primary ring-1 ring-primary" 
                          : "border-border text-muted-foreground hover:border-foreground bg-surface"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Foreground</label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      className="h-10 w-full rounded cursor-pointer border border-border"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Background</label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="h-10 w-full rounded cursor-pointer border border-border"
                    />
                  </div>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium text-foreground">Scale</label>
                  <span className="text-sm text-muted-foreground">{scale}px</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={scale}
                  onChange={(e) => setScale(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium text-foreground">Opacity</label>
                  <span className="text-sm text-muted-foreground">{opacity}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={opacity}
                  onChange={(e) => setOpacity(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

            </div>
          </div>

          <button
            onClick={downloadSvg}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary px-8 py-4 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download SVG File
          </button>
        </div>

        {/* Preview & Code */}
        <div className="lg:col-span-8 space-y-6 flex flex-col h-full">
          <div 
            className="rounded-2xl border border-border flex items-center justify-center shadow-inner relative overflow-hidden transition-all duration-300"
            style={{ 
              height: '250px',
              ...Object.fromEntries(cssCode.split(';').map(s => s.split(':').map(str => str?.trim())).filter(arr => arr.length === 2))
            }}
          >
            {/* The background style automatically renders the SVG via data URI */}
          </div>

          <div className="grid sm:grid-cols-2 gap-6 flex-1">
            <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm flex flex-col">
              <div className="flex items-center justify-between mb-4 border-b border-border pb-2">
                <h3 className="font-semibold text-foreground">CSS Background Code</h3>
                <button
                  onClick={() => copyCode("css")}
                  className="text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded-lg transition-colors"
                >
                  {copied === "css" ? "Copied!" : "Copy CSS"}
                </button>
              </div>
              <pre className="p-4 flex-1 rounded-xl border border-border/50 bg-muted/30 text-xs font-mono overflow-auto text-foreground break-all whitespace-pre-wrap">
                {cssCode}
              </pre>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm flex flex-col">
              <div className="flex items-center justify-between mb-4 border-b border-border pb-2">
                <h3 className="font-semibold text-foreground">Raw SVG Code</h3>
                <button
                  onClick={() => copyCode("svg")}
                  className="text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded-lg transition-colors"
                >
                  {copied === "svg" ? "Copied!" : "Copy SVG"}
                </button>
              </div>
              <pre className="p-4 flex-1 rounded-xl border border-border/50 bg-muted/30 text-xs font-mono overflow-auto text-foreground">
                {svgCode}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
