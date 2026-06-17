"use client";

import React, { useState, useEffect, useCallback } from "react";
import ToolLayout from "@/components/ToolLayout";

// Helper to convert HSL to HEX
const hslToHex = (h: number, s: number, l: number) => {
  l /= 100;
  const a = s * Math.min(l, 1 - l) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
};

export default function ColorPaletteGeneratorTool() {
  const [colors, setColors] = useState<string[]>([]);
  const [schemeType, setSchemeType] = useState<"analogous" | "monochromatic" | "triadic" | "complementary" | "random">("analogous");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const generatePalette = useCallback(() => {
    const baseHue = Math.floor(Math.random() * 360);
    const baseSat = Math.floor(Math.random() * 40) + 50; // 50-90%
    const baseLit = Math.floor(Math.random() * 40) + 30; // 30-70%
    
    let newColors: string[] = [];

    switch (schemeType) {
      case "analogous":
        // Colors adjacent on the color wheel (30 deg apart)
        for (let i = -2; i <= 2; i++) {
          newColors.push(hslToHex((baseHue + i * 30 + 360) % 360, baseSat, baseLit));
        }
        break;
      case "monochromatic":
        // Same hue and saturation, changing lightness
        for (let i = 0; i < 5; i++) {
          newColors.push(hslToHex(baseHue, baseSat, Math.max(10, Math.min(90, baseLit + (i - 2) * 20))));
        }
        break;
      case "triadic":
        // 3 colors spaced 120 deg apart, plus 2 shades
        newColors.push(hslToHex(baseHue, baseSat, baseLit));
        newColors.push(hslToHex(baseHue, baseSat, Math.max(20, baseLit - 20))); // shade
        newColors.push(hslToHex((baseHue + 120) % 360, baseSat, baseLit));
        newColors.push(hslToHex((baseHue + 240) % 360, baseSat, baseLit));
        newColors.push(hslToHex((baseHue + 240) % 360, baseSat, Math.min(80, baseLit + 20))); // tint
        break;
      case "complementary":
        // Opposite colors (180 deg) + shades
        newColors.push(hslToHex(baseHue, baseSat, baseLit));
        newColors.push(hslToHex(baseHue, baseSat, Math.max(20, baseLit - 25))); // base shade
        newColors.push(hslToHex(baseHue, Math.max(20, baseSat - 40), 90)); // very light neutral tint
        newColors.push(hslToHex((baseHue + 180) % 360, baseSat, baseLit));
        newColors.push(hslToHex((baseHue + 180) % 360, baseSat, Math.min(80, baseLit + 20))); // comp tint
        break;
      case "random":
        for (let i = 0; i < 5; i++) {
          newColors.push(hslToHex(Math.floor(Math.random() * 360), Math.floor(Math.random() * 60) + 40, Math.floor(Math.random() * 60) + 20));
        }
        break;
    }

    setColors(newColors);
  }, [schemeType]);

  // Initial generation
  useEffect(() => {
    generatePalette();
  }, [generatePalette]);

  // Handle Spacebar to generate
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && e.target === document.body) {
        e.preventDefault();
        generatePalette();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [generatePalette]);

  const copyColor = (color: string, index: number) => {
    navigator.clipboard.writeText(color);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  const isLightColor = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    // HSP equation
    const hsp = Math.sqrt(0.299 * (r * r) + 0.587 * (g * g) + 0.114 * (b * b));
    return hsp > 127.5;
  };

  return (
    <ToolLayout
      title="Color Palette Generator"
      description="Generate cohesive color palettes for your web and app designs. Explore complementary, analogous, and triadic colors instantly."
      slug="color-palette-generator"
      howToUse={[
        "Select the type of color scheme you want (Analogous, Monochromatic, etc.).",
        "Click 'Generate Palette' or press the Spacebar on your keyboard.",
        "Click on any color swatch to instantly copy its HEX code.",
        "Use the colors in your CSS, Figma, or design software."
      ]}
      features={[
        "Generates mathematically cohesive color harmonies",
        "One-click HEX code copying",
        "Press Spacebar for lightning-fast ideation",
        "Smart text color contrast adaptation"
      ]}
      faqs={[
        {
          question: "What is an Analogous palette?",
          answer: "Analogous color schemes use colors that are next to each other on the color wheel. They usually match well and create serene and comfortable designs."
        },
        {
          question: "What is a Complementary palette?",
          answer: "Colors that are opposite each other on the color wheel are considered to be complementary colors (example: red and green). The high contrast creates a vibrant look."
        },
        {
          question: "Can I use these colors anywhere?",
          answer: "Yes! The HEX codes generated can be used in CSS, HTML, Photoshop, Illustrator, Figma, Canva, or any other digital design tool."
        }
      ]}
    >
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-surface p-4 rounded-2xl border border-border shadow-sm">
          <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
            {[
              { id: "analogous", label: "Analogous" },
              { id: "monochromatic", label: "Monochromatic" },
              { id: "triadic", label: "Triadic" },
              { id: "complementary", label: "Complementary" },
              { id: "random", label: "Random" }
            ].map((type) => (
              <button
                key={type.id}
                onClick={() => setSchemeType(type.id as any)}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                  schemeType === type.id
                    ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>

          <button
            onClick={generatePalette}
            className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-primary/10 text-primary px-6 py-2.5 font-semibold hover:bg-primary/20 transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Generate
            <span className="hidden sm:inline text-xs bg-primary/20 px-1.5 py-0.5 rounded ml-1 font-mono">Space</span>
          </button>
        </div>

        {/* Palette Display */}
        <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm flex flex-col sm:flex-row h-[500px] sm:h-[400px]">
          {colors.map((color, idx) => {
            const isLight = isLightColor(color);
            return (
              <div 
                key={idx}
                onClick={() => copyColor(color, idx)}
                className="flex-1 flex flex-col items-center justify-end p-6 cursor-pointer group transition-all relative"
                style={{ backgroundColor: color }}
              >
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-200"></div>

                {/* Copied Indicator */}
                <div 
                  className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/80 text-white text-sm font-medium px-4 py-2 rounded-lg backdrop-blur-sm transition-all duration-300 ${
                    copiedIndex === idx ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
                  }`}
                >
                  Copied!
                </div>
                
                <div className="relative z-10 flex flex-col items-center gap-1 opacity-0 group-hover:opacity-100 sm:opacity-100 transition-opacity">
                  <span className={`font-mono text-lg font-bold tracking-wider ${isLight ? 'text-black/70' : 'text-white/90'}`}>
                    {color}
                  </span>
                  <span className={`text-xs font-medium uppercase tracking-widest ${isLight ? 'text-black/50' : 'text-white/60'}`}>
                    Click to Copy
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ToolLayout>
  );
}
