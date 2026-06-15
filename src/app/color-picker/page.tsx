"use client";

import { useState, useCallback } from "react";
import ToolLayout from "@/components/ToolLayout";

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

export default function ColorPickerPage() {
  const [color, setColor] = useState("#6366f1");
  const [contrastColor, setContrastColor] = useState("#ffffff");
  const [copied, setCopied] = useState("");

  const rgb = hexToRgb(color);
  const hsl = rgb ? rgbToHsl(rgb.r, rgb.g, rgb.b) : null;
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

  // Generate palette (analogous, complementary, triadic)
  const generatePalette = useCallback(() => {
    if (!hsl) return [];
    const shades = [];
    for (let i = 10; i <= 90; i += 10) {
      shades.push(`hsl(${hsl.h}, ${hsl.s}%, ${i}%)`);
    }
    return shades;
  }, [hsl]);

  const palette = generatePalette();

  const colorValues = rgb && hsl ? [
    { label: "HEX", value: color.toUpperCase() },
    { label: "RGB", value: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` },
    { label: "HSL", value: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` },
    { label: "RGB Array", value: `[${rgb.r}, ${rgb.g}, ${rgb.b}]` },
  ] : [];

  return (
    <ToolLayout
      title="Color Picker"
      description="Pick colors and convert between HEX, RGB, and HSL formats. Generate color palettes and check contrast ratios."
      slug="color-picker"
      howToUse={[
        "Use the color picker or enter a HEX value to select a color.",
        "View the color in HEX, RGB, and HSL formats.",
        "Click any value to copy it to your clipboard.",
        "Check contrast ratio with another color for accessibility.",
      ]}
      features={[
        "Visual color picker",
        "HEX, RGB, HSL conversion",
        "One-click copy color values",
        "Color shade palette generation",
        "Contrast ratio checker (WCAG)",
        "Accessibility rating (AA/AAA)",
        "Works completely offline",
        "No data sent anywhere",
      ]}
      faqs={[
        {
          question: "What is a HEX color code?",
          answer:
            "A HEX color code is a 6-digit code preceded by # that represents a color. The first two digits represent red, the middle two green, and the last two blue.",
        },
        {
          question: "What is a good contrast ratio?",
          answer:
            "WCAG 2.0 recommends a minimum contrast ratio of 4.5:1 for normal text (AA) and 7:1 for enhanced contrast (AAA). Large text requires only 3:1 (AA).",
        },
        {
          question: "What is HSL?",
          answer:
            "HSL stands for Hue, Saturation, and Lightness. It is an alternative color model that is often more intuitive for designers than RGB or HEX.",
        },
        {
          question: "Why does contrast ratio matter?",
          answer:
            "Good contrast ratios ensure that text is readable by people with visual impairments. It is a key requirement for web accessibility (WCAG compliance).",
        },
      ]}
    >
      {/* Color Picker */}
      <div className="mb-6 flex flex-col items-center gap-6 sm:flex-row">
        <div className="flex flex-col items-center gap-3">
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-32 w-32 cursor-pointer rounded-2xl border-2 border-border"
            id="color-picker-input"
          />
          <input
            type="text"
            value={color}
            onChange={(e) => {
              const val = e.target.value;
              if (/^#[0-9a-fA-F]{0,6}$/.test(val)) setColor(val);
            }}
            className="w-32 rounded-lg border border-input-border bg-input px-3 py-2 text-center font-mono text-sm text-foreground focus:border-primary focus:outline-none"
            id="hex-input"
          />
          <button
            onClick={generateRandomColor}
            className="rounded-lg bg-muted px-4 py-2 text-sm font-medium text-foreground hover:bg-border"
          >
            Random Color
          </button>
        </div>

        {/* Color Values */}
        <div className="flex-1 space-y-2">
          {colorValues.map((cv) => (
            <div
              key={cv.label}
              className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3"
            >
              <div>
                <span className="text-xs text-muted-foreground">
                  {cv.label}
                </span>
                <div className="font-mono text-sm font-medium text-foreground">
                  {cv.value}
                </div>
              </div>
              <button
                onClick={() => handleCopy(cv.value, cv.label)}
                className="rounded-lg bg-muted px-3 py-1 text-xs font-medium text-muted-foreground hover:bg-border hover:text-foreground"
              >
                {copied === cv.label ? "Copied!" : "Copy"}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Preview */}
      <div
        className="mb-6 flex items-center justify-center rounded-xl p-8"
        style={{ backgroundColor: color }}
      >
        <span
          className="text-lg font-bold"
          style={{
            color:
              (hsl?.l ?? 50) > 50 ? "#000000" : "#ffffff",
          }}
        >
          Preview Text on {color.toUpperCase()}
        </span>
      </div>

      {/* Shade Palette */}
      <div className="mb-6">
        <h3 className="mb-2 text-sm font-semibold text-foreground">
          Shade Palette
        </h3>
        <div className="flex overflow-hidden rounded-xl">
          {palette.map((shade, i) => (
            <button
              key={i}
              className="h-12 flex-1 transition-transform hover:scale-y-125"
              style={{ backgroundColor: shade }}
              onClick={() => handleCopy(shade, `shade-${i}`)}
              title={shade}
            />
          ))}
        </div>
      </div>

      {/* Contrast Checker */}
      <div className="rounded-xl border border-border bg-surface p-4">
        <h3 className="mb-3 text-sm font-semibold text-foreground">
          Contrast Checker
        </h3>
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <label className="text-sm text-muted-foreground">
              Background:
            </label>
            <input
              type="color"
              value={contrastColor}
              onChange={(e) => setContrastColor(e.target.value)}
              className="h-8 w-8 cursor-pointer rounded-lg border border-border"
            />
            <span className="font-mono text-sm text-foreground">
              {contrastColor.toUpperCase()}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">Ratio:</span>
            <span className="text-lg font-bold text-foreground">
              {contrast.toFixed(2)}:1
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                contrast >= 7
                  ? "bg-success/10 text-success"
                  : contrast >= 4.5
                    ? "bg-warning/10 text-warning"
                    : "bg-danger/10 text-danger"
              }`}
            >
              {contrast >= 7
                ? "AAA ✓"
                : contrast >= 4.5
                  ? "AA ✓"
                  : "Fail ✗"}
            </span>
          </div>
        </div>
        <div
          className="mt-3 flex items-center justify-center rounded-lg p-4"
          style={{ backgroundColor: contrastColor }}
        >
          <span className="font-semibold" style={{ color: color }}>
            Sample Text Preview
          </span>
        </div>
      </div>
    </ToolLayout>
  );
}
