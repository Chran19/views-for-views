"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function BoxShadowGeneratorTool() {
  const [hOffset, setHOffset] = useState(0);
  const [vOffset, setVOffset] = useState(10);
  const [blur, setBlur] = useState(15);
  const [spread, setSpread] = useState(-3);
  const [color, setColor] = useState("#000000");
  const [opacity, setOpacity] = useState(10);
  const [inset, setInset] = useState(false);

  const [boxColor, setBoxColor] = useState("#ffffff");
  const [bgColor, setBgColor] = useState("#f3f4f6");

  const [cssCode, setCssCode] = useState("");
  const [copied, setCopied] = useState(false);

  // Convert hex to rgba string
  const hexToRgba = (hex: string, op: number) => {
    let r = 0, g = 0, b = 0;
    // 3 digits
    if (hex.length === 4) {
      r = parseInt(hex[1] + hex[1], 16);
      g = parseInt(hex[2] + hex[2], 16);
      b = parseInt(hex[3] + hex[3], 16);
    }
    // 6 digits
    else if (hex.length === 7) {
      r = parseInt(hex.substring(1, 3), 16);
      g = parseInt(hex.substring(3, 5), 16);
      b = parseInt(hex.substring(5, 7), 16);
    }
    return `rgba(${r}, ${g}, ${b}, ${op / 100})`;
  };

  const boxShadowString = `${inset ? 'inset ' : ''}${hOffset}px ${vOffset}px ${blur}px ${spread}px ${hexToRgba(color, opacity)}`;

  useEffect(() => {
    setCssCode(`box-shadow: ${boxShadowString};\n-webkit-box-shadow: ${boxShadowString};\n-moz-box-shadow: ${boxShadowString};`);
  }, [boxShadowString]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(cssCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="CSS Box Shadow Generator"
      description="Visually generate CSS box-shadow properties. Create soft UI shadows, inset shadows, and neomorphic designs instantly."
      slug="box-shadow-generator"
      howToUse={[
        "Use the sliders to adjust the horizontal and vertical offsets.",
        "Change the blur and spread radius to soften or harden the shadow.",
        "Pick a shadow color and adjust its opacity.",
        "Toggle 'Inset' if you want the shadow inside the box.",
        "Copy the generated CSS code."
      ]}
      features={[
        "Live visual preview of your shadow",
        "Generates cross-browser compatible CSS (with vendor prefixes)",
        "Adjustable background and box colors for testing contrast",
        "Supports inset shadows"
      ]}
      faqs={[
        {
          question: "What is CSS box-shadow?",
          answer: "The box-shadow CSS property adds shadow effects around an element's frame. You can set multiple effects separated by commas."
        },
        {
          question: "What is an inset shadow?",
          answer: "An inset shadow is drawn inside the border of the box instead of outside. It creates an effect that the box is sunken into the page."
        },
        {
          question: "How do I make a soft shadow?",
          answer: "For a modern, soft UI shadow, keep the offsets relatively small (0-10px), increase the blur significantly (15-30px), add a slightly negative spread, and keep the opacity very low (5-15%)."
        }
      ]}
    >
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-6">
            <h3 className="font-semibold text-foreground border-b border-border pb-2">Shadow Settings</h3>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium text-foreground">Horizontal Offset</label>
                  <span className="text-sm text-muted-foreground">{hOffset}px</span>
                </div>
                <input
                  type="range"
                  min="-50"
                  max="50"
                  value={hOffset}
                  onChange={(e) => setHOffset(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium text-foreground">Vertical Offset</label>
                  <span className="text-sm text-muted-foreground">{vOffset}px</span>
                </div>
                <input
                  type="range"
                  min="-50"
                  max="50"
                  value={vOffset}
                  onChange={(e) => setVOffset(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium text-foreground">Blur Radius</label>
                  <span className="text-sm text-muted-foreground">{blur}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={blur}
                  onChange={(e) => setBlur(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium text-foreground">Spread Radius</label>
                  <span className="text-sm text-muted-foreground">{spread}px</span>
                </div>
                <input
                  type="range"
                  min="-50"
                  max="50"
                  value={spread}
                  onChange={(e) => setSpread(parseInt(e.target.value))}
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
                  min="0"
                  max="100"
                  value={opacity}
                  onChange={(e) => setOpacity(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Shadow Color</label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="h-10 w-10 rounded cursor-pointer border border-border"
                    />
                    <span className="text-sm text-muted-foreground font-mono uppercase">{color}</span>
                  </div>
                </div>
                <div className="flex flex-col justify-end">
                  <label className="flex items-center gap-2 cursor-pointer bg-muted/50 p-2.5 rounded-lg border border-border hover:bg-muted transition-colors">
                    <input
                      type="checkbox"
                      checked={inset}
                      onChange={(e) => setInset(e.target.checked)}
                      className="w-4 h-4 text-primary rounded border-border focus:ring-primary"
                    />
                    <span className="text-sm font-medium text-foreground">Inset Shadow</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-4">
            <h3 className="font-semibold text-foreground border-b border-border pb-2">Preview Settings</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Box Color</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={boxColor}
                    onChange={(e) => setBoxColor(e.target.value)}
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
          </div>
        </div>

        {/* Preview & Code */}
        <div className="lg:col-span-7 space-y-6 flex flex-col h-full">
          <div 
            className="rounded-2xl border border-border flex items-center justify-center shadow-inner relative overflow-hidden transition-colors duration-300"
            style={{ backgroundColor: bgColor, minHeight: '350px' }}
          >
            <div
              className="w-48 h-48 sm:w-64 sm:h-64 rounded-2xl flex items-center justify-center text-center p-4 transition-all duration-300"
              style={{
                backgroundColor: boxColor,
                boxShadow: boxShadowString,
              }}
            >
              <span 
                className="font-medium text-sm mix-blend-difference opacity-50"
                style={{ color: '#ffffff' }}
              >
                Preview Box
              </span>
            </div>
          </div>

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
