"use client";

import { useState, useCallback, useRef } from "react";
import ToolLayout from "@/components/ToolLayout";

// --- Color Conversion Utilities ---
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("")
  );
}

function rgbToHsl(
  r: number,
  g: number,
  b: number
): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return {
    r: Math.round(255 * f(0)),
    g: Math.round(255 * f(8)),
    b: Math.round(255 * f(4))
  };
}

function rgbToCmyk(r: number, g: number, b: number): { c: number; m: number; y: number; k: number } {
  let c = 1 - (r / 255);
  let m = 1 - (g / 255);
  let y = 1 - (b / 255);
  let k = Math.min(c, Math.min(m, y));
  
  if (k === 1) {
    return { c: 0, m: 0, y: 0, k: 100 };
  }
  
  c = Math.round(((c - k) / (1 - k)) * 100);
  m = Math.round(((m - k) / (1 - k)) * 100);
  y = Math.round(((y - k) / (1 - k)) * 100);
  k = Math.round(k * 100);
  
  return { c, m, y, k };
}

function getContrastRatio(hex1: string, hex2: string): number {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);
  if (!rgb1 || !rgb2) return 0;

  const luminance = (r: number, g: number, b: number) => {
    const [rs, gs, bs] = [r, g, b].map((c) => {
      c /= 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  };

  const l1 = luminance(rgb1.r, rgb1.g, rgb1.b);
  const l2 = luminance(rgb2.r, rgb2.g, rgb2.b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

// --- Main Component ---
export default function ColorPickerPage() {
  const [color, setColor] = useState("#6366f1");
  const [contrastColor, setContrastColor] = useState("#ffffff");
  const [copied, setCopied] = useState("");
  const [activeTab, setActiveTab] = useState<"harmonies" | "image" | "export">("harmonies");
  
  // Image Extractor State
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  const rgb = hexToRgb(color);
  const hsl = rgb ? rgbToHsl(rgb.r, rgb.g, rgb.b) : null;
  const cmyk = rgb ? rgbToCmyk(rgb.r, rgb.g, rgb.b) : null;
  const contrast = getContrastRatio(color, contrastColor);

  const generateRandomColor = () => {
    const randomHex = Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    setColor(`#${randomHex}`);
  };

  const handleCopy = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(""), 2000);
  };

  // Harmonies Generators
  const getShades = useCallback(() => {
    if (!hsl) return [];
    const shades = [];
    for (let i = 10; i <= 90; i += 10) shades.push(`hsl(${hsl.h}, ${hsl.s}%, ${i}%)`);
    return shades;
  }, [hsl]);

  const getComplementary = useCallback(() => {
    if (!hsl) return [];
    return [
       `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
       `hsl(${(hsl.h + 180) % 360}, ${hsl.s}%, ${hsl.l}%)`
    ];
  }, [hsl]);

  const getAnalogous = useCallback(() => {
    if (!hsl) return [];
    return [
       `hsl(${(hsl.h - 30 + 360) % 360}, ${hsl.s}%, ${hsl.l}%)`,
       `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
       `hsl(${(hsl.h + 30) % 360}, ${hsl.s}%, ${hsl.l}%)`
    ];
  }, [hsl]);

  const getTriadic = useCallback(() => {
    if (!hsl) return [];
    return [
       `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
       `hsl(${(hsl.h + 120) % 360}, ${hsl.s}%, ${hsl.l}%)`,
       `hsl(${(hsl.h + 240) % 360}, ${hsl.s}%, ${hsl.l}%)`
    ];
  }, [hsl]);

  const getTetradic = useCallback(() => {
    if (!hsl) return [];
    return [
       `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
       `hsl(${(hsl.h + 90) % 360}, ${hsl.s}%, ${hsl.l}%)`,
       `hsl(${(hsl.h + 180) % 360}, ${hsl.s}%, ${hsl.l}%)`,
       `hsl(${(hsl.h + 270) % 360}, ${hsl.s}%, ${hsl.l}%)`
    ];
  }, [hsl]);

  const colorValues = rgb && hsl && cmyk ? [
    { label: "HEX", value: color.toUpperCase() },
    { label: "RGB", value: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` },
    { label: "HSL", value: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` },
    { label: "CMYK", value: `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)` },
  ] : [];

  // Image Extractor
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !canvasRef.current) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        // Scale down large images to fit canvas width (max 600px)
        const maxWidth = 600;
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
           height = Math.round((maxWidth / width) * height);
           width = maxWidth;
        }
        
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);
        setImageLoaded(true);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
     const canvas = canvasRef.current;
     if (!canvas) return;
     const ctx = canvas.getContext('2d');
     if (!ctx) return;

     const rect = canvas.getBoundingClientRect();
     const scaleX = canvas.width / rect.width;
     const scaleY = canvas.height / rect.height;
     
     const x = (e.clientX - rect.left) * scaleX;
     const y = (e.clientY - rect.top) * scaleY;

     const pixel = ctx.getImageData(x, y, 1, 1).data;
     const hex = rgbToHex(pixel[0], pixel[1], pixel[2]);
     setColor(hex);
  };

  // Generate CSS/Tailwind Export string
  const getExportString = () => {
    if (!hsl) return "";
    const shades = getShades();
    // Helper to convert hsl string back to hex for tailwind export if needed, 
    // but CSS vars are easier with HSL.
    
    return `/* --- CSS Variables --- */
:root {
  --color-primary: ${hsl.h} ${hsl.s}% ${hsl.l}%;
  --color-primary-light: ${hsl.h} ${hsl.s}% ${Math.min(100, hsl.l + 20)}%;
  --color-primary-dark: ${hsl.h} ${hsl.s}% ${Math.max(0, hsl.l - 20)}%;
}

/* Usage: background-color: hsl(var(--color-primary)); */

/* --- Tailwind CSS Config (tailwind.config.js) --- */
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '${color.toUpperCase()}',
          50:  '${rgbToHex(hslToRgb(hsl.h, hsl.s, 95).r, hslToRgb(hsl.h, hsl.s, 95).g, hslToRgb(hsl.h, hsl.s, 95).b)}',
          100: '${rgbToHex(hslToRgb(hsl.h, hsl.s, 90).r, hslToRgb(hsl.h, hsl.s, 90).g, hslToRgb(hsl.h, hsl.s, 90).b)}',
          200: '${rgbToHex(hslToRgb(hsl.h, hsl.s, 80).r, hslToRgb(hsl.h, hsl.s, 80).g, hslToRgb(hsl.h, hsl.s, 80).b)}',
          300: '${rgbToHex(hslToRgb(hsl.h, hsl.s, 70).r, hslToRgb(hsl.h, hsl.s, 70).g, hslToRgb(hsl.h, hsl.s, 70).b)}',
          400: '${rgbToHex(hslToRgb(hsl.h, hsl.s, 60).r, hslToRgb(hsl.h, hsl.s, 60).g, hslToRgb(hsl.h, hsl.s, 60).b)}',
          500: '${color.toUpperCase()}',
          600: '${rgbToHex(hslToRgb(hsl.h, hsl.s, 40).r, hslToRgb(hsl.h, hsl.s, 40).g, hslToRgb(hsl.h, hsl.s, 40).b)}',
          700: '${rgbToHex(hslToRgb(hsl.h, hsl.s, 30).r, hslToRgb(hsl.h, hsl.s, 30).g, hslToRgb(hsl.h, hsl.s, 30).b)}',
          800: '${rgbToHex(hslToRgb(hsl.h, hsl.s, 20).r, hslToRgb(hsl.h, hsl.s, 20).g, hslToRgb(hsl.h, hsl.s, 20).b)}',
          900: '${rgbToHex(hslToRgb(hsl.h, hsl.s, 10).r, hslToRgb(hsl.h, hsl.s, 10).g, hslToRgb(hsl.h, hsl.s, 10).b)}',
        }
      }
    }
  }
}`;
  };

  return (
    <ToolLayout
      title="Advanced Color Picker & Accessibility Suite"
      description="Professional color management tool. Extract colors from images, check WCAG contrast, generate harmonic palettes, and export to Tailwind/CSS."
      slug="color-picker"
      howToUse={[
        "Click the large colored square to open your native OS visual color picker.",
        "Paste any HEX code into the input box to instantly convert it to RGB, HSL, and CMYK formats.",
        "To check accessibility, adjust the 'Background' color in the Contrast Checker and review the WCAG pass/fail scores.",
        "Switch to the 'Harmonies' tab to view mathematically generated color palettes (Analogous, Triadic, etc.).",
        "Switch to the 'Image Extractor' tab, upload any photo, and click anywhere on the image to sample a pixel's exact color.",
        "Switch to the 'Code Export' tab to copy ready-to-use CSS Variables or a Tailwind CSS configuration object.",
      ]}
      features={[
        "Automatic conversion between HEX, RGB, HSL, and CMYK models",
        "Built-in Accessibility Contrast Checker (validates against WCAG AA and AAA standards)",
        "Image Color Extractor: Upload an image and sample pixel colors directly",
        "Advanced Color Theory Palettes: Generates Analogous, Complementary, Triadic, and Tetradic harmonies",
        "Developer Export: Auto-generates CSS variables and a full Tailwind CSS 50-900 color scale",
        "Instant one-click clipboard copying for all formats",
        "100% Offline client-side processing — images are never uploaded to a server",
      ]}
      faqs={[
        {
          question: "What is the difference between CMYK and RGB?",
          answer: "RGB (Red, Green, Blue) is used for screens and digital displays, utilizing light. CMYK (Cyan, Magenta, Yellow, Key/Black) is used for physical printing, utilizing ink. Our tool provides CMYK approximations to help designers transition from screen to print.",
        },
        {
          question: "What is a good contrast ratio for web accessibility?",
          answer: "According to the Web Content Accessibility Guidelines (WCAG 2.0), you need a minimum contrast ratio of 4.5:1 for normal text (AA compliance) and 7:1 for enhanced contrast (AAA compliance). For large text (18pt or 14pt bold), the minimum drops to 3:1.",
        },
        {
          question: "How do color harmonies work?",
          answer: "Harmonies use color theory mathematics based on the color wheel (360 degrees of hue). Complementary colors are 180° apart, Triadic uses three colors spaced 120° apart, and Analogous uses colors immediately next to each other (e.g., 30° apart).",
        },
        {
          question: "Is my uploaded image sent to a server?",
          answer: "No. The Image Extractor uses the HTML5 Canvas API to draw and read the image entirely locally within your browser. No data ever leaves your device.",
        },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start mb-8">
        {/* Left Column: Picker & Values */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm flex flex-col items-center">
            
            <div className="relative mb-6">
               <input
                 type="color"
                 value={color}
                 onChange={(e) => setColor(e.target.value)}
                 className="h-40 w-40 cursor-pointer rounded-2xl border-4 border-surface shadow-inner"
                 style={{ padding: 0 }}
                 id="color-picker-input"
               />
               <div className="absolute -bottom-3 left-1/2 -translate-x-1/2">
                  <button
                    onClick={generateRandomColor}
                    className="rounded-full bg-primary p-2 text-primary-foreground hover:bg-primary-hover shadow-lg transition-transform hover:scale-110"
                    title="Generate Random Color"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.59-9.21l-5.36-2.5"/></svg>
                  </button>
               </div>
            </div>

            <div className="w-full max-w-xs relative mt-4">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-mono font-bold">#</span>
              <input
                type="text"
                value={color.replace("#", "")}
                onChange={(e) => {
                  const val = e.target.value;
                  if (/^[0-9a-fA-F]{0,6}$/.test(val)) setColor(`#${val}`);
                }}
                maxLength={6}
                className="w-full rounded-xl border border-input-border bg-input py-3 pl-8 pr-4 text-center font-mono text-lg font-bold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                id="hex-input"
              />
            </div>
          </div>

          {/* Color Values List */}
          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
             <div className="p-3 border-b border-border bg-surface">
               <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">Formats</h3>
             </div>
             <div className="divide-y divide-border">
               {colorValues.map((cv) => (
                 <div key={cv.label} className="flex items-center justify-between p-3 hover:bg-surface transition-colors">
                   <div className="flex flex-col">
                     <span className="text-[10px] font-bold text-muted-foreground uppercase">{cv.label}</span>
                     <span className="font-mono text-sm font-medium text-foreground">{cv.value}</span>
                   </div>
                   <button
                     onClick={() => handleCopy(cv.value, cv.label)}
                     className="rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary/20 transition-colors"
                   >
                     {copied === cv.label ? "Copied!" : "Copy"}
                   </button>
                 </div>
               ))}
             </div>
          </div>
        </div>

        {/* Right Column: Contrast & Tabs */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Contrast Checker Card */}
          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
             <div className="p-4 border-b border-border bg-surface flex justify-between items-center">
                <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                   <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>
                   WCAG Contrast Checker
                </h3>
                <div className="flex items-center gap-2">
                   <span className="text-xs text-muted-foreground font-semibold">Background:</span>
                   <input type="color" value={contrastColor} onChange={(e) => setContrastColor(e.target.value)} className="h-6 w-6 rounded cursor-pointer border-0 p-0" />
                </div>
             </div>
             <div className="p-6" style={{ backgroundColor: contrastColor }}>
                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                   <div>
                      <h4 className="text-3xl font-black mb-2" style={{ color }}>{contrast.toFixed(2)}</h4>
                      <p className="text-sm font-medium opacity-80" style={{ color }}>Contrast Ratio</p>
                   </div>
                   <div className="flex gap-4">
                      <div className="flex flex-col items-center bg-black/10 rounded-lg p-3 backdrop-blur-sm">
                         <span className="text-xs font-bold uppercase mb-1" style={{ color }}>Normal Text</span>
                         <span className={`px-2 py-0.5 rounded text-xs font-bold ${contrast >= 4.5 ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}>
                            {contrast >= 4.5 ? "AA PASS" : "FAIL"}
                         </span>
                         <span className={`px-2 py-0.5 rounded text-[10px] font-bold mt-1 ${contrast >= 7 ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}>
                            {contrast >= 7 ? "AAA PASS" : "FAIL"}
                         </span>
                      </div>
                      <div className="flex flex-col items-center bg-black/10 rounded-lg p-3 backdrop-blur-sm">
                         <span className="text-xs font-bold uppercase mb-1" style={{ color }}>Large Text</span>
                         <span className={`px-2 py-0.5 rounded text-xs font-bold ${contrast >= 3 ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}>
                            {contrast >= 3 ? "AA PASS" : "FAIL"}
                         </span>
                         <span className={`px-2 py-0.5 rounded text-[10px] font-bold mt-1 ${contrast >= 4.5 ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}>
                            {contrast >= 4.5 ? "AAA PASS" : "FAIL"}
                         </span>
                      </div>
                   </div>
                </div>
             </div>
          </div>

          {/* Advanced Tools Tabs */}
          <div className="rounded-xl border border-border bg-card shadow-sm flex-1 flex flex-col">
             <div className="flex p-1 bg-surface border-b border-border">
                <button onClick={() => setActiveTab("harmonies")} className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${activeTab === "harmonies" ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Harmonies</button>
                <button onClick={() => setActiveTab("image")} className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${activeTab === "image" ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Extract Image</button>
                <button onClick={() => setActiveTab("export")} className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${activeTab === "export" ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Export Code</button>
             </div>

             <div className="p-6 flex-1">
                {activeTab === "harmonies" && (
                   <div className="space-y-6 animate-in fade-in">
                      {/* Shades */}
                      <div>
                         <div className="text-xs font-bold text-muted-foreground uppercase mb-2">Monochromatic Shades</div>
                         <div className="flex h-12 rounded-lg overflow-hidden border border-border">
                            {getShades().map((s, i) => (
                               <div key={`shade-${i}`} onClick={() => {setColor(rgbToHex(hslToRgb(...(s.match(/\d+/g) || []).map(Number) as [number,number,number]).r, hslToRgb(...(s.match(/\d+/g) || []).map(Number) as [number,number,number]).g, hslToRgb(...(s.match(/\d+/g) || []).map(Number) as [number,number,number]).b));}} className="flex-1 cursor-pointer transition-transform hover:scale-110" style={{ backgroundColor: s }} title={s}></div>
                            ))}
                         </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-6">
                         <div>
                            <div className="text-xs font-bold text-muted-foreground uppercase mb-2">Complementary</div>
                            <div className="flex h-12 rounded-lg overflow-hidden border border-border">
                               {getComplementary().map((s, i) => <div key={`comp-${i}`} onClick={() => {const c = s.match(/\d+/g)!.map(Number); setColor(rgbToHex(hslToRgb(c[0],c[1],c[2]).r, hslToRgb(c[0],c[1],c[2]).g, hslToRgb(c[0],c[1],c[2]).b));}} className="flex-1 cursor-pointer" style={{ backgroundColor: s }}></div>)}
                            </div>
                         </div>
                         <div>
                            <div className="text-xs font-bold text-muted-foreground uppercase mb-2">Analogous</div>
                            <div className="flex h-12 rounded-lg overflow-hidden border border-border">
                               {getAnalogous().map((s, i) => <div key={`ana-${i}`} onClick={() => {const c = s.match(/\d+/g)!.map(Number); setColor(rgbToHex(hslToRgb(c[0],c[1],c[2]).r, hslToRgb(c[0],c[1],c[2]).g, hslToRgb(c[0],c[1],c[2]).b));}} className="flex-1 cursor-pointer" style={{ backgroundColor: s }}></div>)}
                            </div>
                         </div>
                         <div>
                            <div className="text-xs font-bold text-muted-foreground uppercase mb-2">Triadic</div>
                            <div className="flex h-12 rounded-lg overflow-hidden border border-border">
                               {getTriadic().map((s, i) => <div key={`tri-${i}`} onClick={() => {const c = s.match(/\d+/g)!.map(Number); setColor(rgbToHex(hslToRgb(c[0],c[1],c[2]).r, hslToRgb(c[0],c[1],c[2]).g, hslToRgb(c[0],c[1],c[2]).b));}} className="flex-1 cursor-pointer" style={{ backgroundColor: s }}></div>)}
                            </div>
                         </div>
                         <div>
                            <div className="text-xs font-bold text-muted-foreground uppercase mb-2">Tetradic</div>
                            <div className="flex h-12 rounded-lg overflow-hidden border border-border">
                               {getTetradic().map((s, i) => <div key={`tet-${i}`} onClick={() => {const c = s.match(/\d+/g)!.map(Number); setColor(rgbToHex(hslToRgb(c[0],c[1],c[2]).r, hslToRgb(c[0],c[1],c[2]).g, hslToRgb(c[0],c[1],c[2]).b));}} className="flex-1 cursor-pointer" style={{ backgroundColor: s }}></div>)}
                            </div>
                         </div>
                      </div>
                      <p className="text-[10px] text-muted-foreground text-center">Click any color block above to set it as your primary color.</p>
                   </div>
                )}

                {activeTab === "image" && (
                   <div className="flex flex-col items-center justify-center h-full animate-in fade-in">
                      {!imageLoaded && (
                         <div className="w-full h-48 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center bg-surface relative">
                            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground mb-3"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                            <span className="text-sm font-bold text-foreground">Upload an image to extract colors</span>
                            <span className="text-xs text-muted-foreground mt-1">PNG, JPG, or WEBP</span>
                            <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                         </div>
                      )}
                      
                      <div className={`relative rounded-xl overflow-hidden border border-border shadow-inner max-w-full ${!imageLoaded && "hidden"}`}>
                         <canvas ref={canvasRef} onClick={handleCanvasClick} className="max-w-full cursor-crosshair hover:opacity-90 transition-opacity" title="Click to pick color"></canvas>
                      </div>
                      
                      {imageLoaded && (
                         <div className="mt-4 flex items-center justify-between w-full">
                            <span className="text-xs font-semibold text-muted-foreground">Click anywhere on the image</span>
                            <label className="cursor-pointer text-xs font-bold text-primary hover:underline">
                               Upload New Image
                               <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                            </label>
                         </div>
                      )}
                   </div>
                )}

                {activeTab === "export" && (
                   <div className="flex flex-col h-full animate-in fade-in">
                      <div className="flex justify-between items-center mb-2">
                         <span className="text-xs font-bold text-muted-foreground uppercase">CSS / Tailwind Config</span>
                         <button onClick={() => handleCopy(getExportString(), "export")} className="text-xs font-bold text-primary hover:text-primary-hover">
                            {copied === "export" ? "Copied!" : "Copy Code"}
                         </button>
                      </div>
                      <textarea
                         readOnly
                         value={getExportString()}
                         className="flex-1 w-full resize-none bg-input border border-input-border rounded-xl p-4 font-mono text-[11px] leading-relaxed text-foreground focus:outline-none"
                      />
                   </div>
                )}
             </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
