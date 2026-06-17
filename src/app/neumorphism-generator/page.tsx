"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function NeumorphismTool() {
  const [color, setColor] = useState("#e0e5ec");
  const [size, setSize] = useState(250);
  const [radius, setRadius] = useState(50);
  const [distance, setDistance] = useState(20);
  const [intensity, setIntensity] = useState(15);
  const [blur, setBlur] = useState(40);
  const [shape, setShape] = useState<"flat" | "concave" | "convex" | "pressed">("flat");

  const [cssCode, setCssCode] = useState("");
  const [boxStyle, setBoxStyle] = useState<any>({});
  const [copied, setCopied] = useState(false);

  // Helper to adjust color brightness
  const shadeColor = (col: string, amt: number) => {
    let usePound = false;
    if (col[0] == "#") {
      col = col.slice(1);
      usePound = true;
    }
    const num = parseInt(col, 16);
    let r = (num >> 16) + amt;
    if (r > 255) r = 255;
    else if (r < 0) r = 0;
    let b = ((num >> 8) & 0x00FF) + amt;
    if (b > 255) b = 255;
    else if (b < 0) b = 0;
    let g = (num & 0x0000FF) + amt;
    if (g > 255) g = 255;
    else if (g < 0) g = 0;
    return (usePound ? "#" : "") + (g | (b << 8) | (r << 16)).toString(16).padStart(6, '0');
  };

  useEffect(() => {
    const lightColor = shadeColor(color, intensity);
    const darkColor = shadeColor(color, -intensity);
    
    let shadow = "";
    let background = color;

    if (shape === "flat") {
      shadow = `${distance}px ${distance}px ${blur}px ${darkColor}, -${distance}px -${distance}px ${blur}px ${lightColor}`;
    } else if (shape === "pressed") {
      shadow = `inset ${distance}px ${distance}px ${blur}px ${darkColor}, inset -${distance}px -${distance}px ${blur}px ${lightColor}`;
    } else if (shape === "concave") {
      background = `linear-gradient(145deg, ${shadeColor(color, -10)}, ${shadeColor(color, 10)})`;
      shadow = `${distance}px ${distance}px ${blur}px ${darkColor}, -${distance}px -${distance}px ${blur}px ${lightColor}`;
    } else if (shape === "convex") {
      background = `linear-gradient(145deg, ${shadeColor(color, 10)}, ${shadeColor(color, -10)})`;
      shadow = `${distance}px ${distance}px ${blur}px ${darkColor}, -${distance}px -${distance}px ${blur}px ${lightColor}`;
    }

    setBoxStyle({
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: `${radius}px`,
      background: background,
      boxShadow: shadow
    });

    setCssCode(`.neumorphic {
  border-radius: ${radius}px;
  background: ${background};
  box-shadow: ${shadow};
}`);

  }, [color, size, radius, distance, intensity, blur, shape]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(cssCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="Neumorphism CSS Generator"
      description="Create soft UI Neumorphic shadows and generate the CSS code instantly. Perfect for modern, tactile web designs."
      slug="neumorphism-generator"
      howToUse={[
        "Pick a base color. Neumorphism works best with light grays, soft blues, or pastels.",
        "Choose a shape style: Flat, Concave, Convex, or Pressed.",
        "Adjust the Distance and Blur sliders to control the shadow's size.",
        "Change the Intensity to make the shadow contrast sharper.",
        "Copy the CSS code and apply it to an element with the exact same background color."
      ]}
      features={[
        "Live interactive 3D soft-UI preview",
        "Supports 4 different Neumorphic surface shapes",
        "Automatically calculates light and dark shadow tones",
        "Clean, ready-to-use CSS output"
      ]}
      faqs={[
        {
          question: "What is Neumorphism?",
          answer: "Neumorphism (or Soft UI) is a design trend that makes elements appear as if they are extruded from the background. It uses two shadows—one light and one dark—to create a 3D physical effect."
        },
        {
          question: "Why does it look weird on my site?",
          answer: "For Neumorphism to work, the element's background color must be identical to the parent container's background color. If the colors mismatch, the illusion breaks."
        }
      ]}
    >
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-6">
            <h3 className="font-semibold text-foreground border-b border-border pb-2">Shape Settings</h3>
            
            <div className="space-y-6">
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

              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">Surface Shape</label>
                <div className="grid grid-cols-2 gap-2">
                  {["flat", "concave", "convex", "pressed"].map((t) => (
                    <button
                      key={t}
                      onClick={() => setShape(t as any)}
                      className={`p-2 text-center rounded-lg border transition-colors text-sm font-medium capitalize ${
                        shape === t 
                          ? "border-primary bg-primary/10 text-primary ring-1 ring-primary" 
                          : "border-border text-muted-foreground hover:border-foreground bg-surface"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium text-foreground">Size</label>
                  <span className="text-sm text-muted-foreground">{size}px</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="400"
                  value={size}
                  onChange={(e) => setSize(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium text-foreground">Radius</label>
                  <span className="text-sm text-muted-foreground">{radius}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="200"
                  value={radius}
                  onChange={(e) => setRadius(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-6">
            <h3 className="font-semibold text-foreground border-b border-border pb-2">Shadow Settings</h3>
            
            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium text-foreground">Distance</label>
                  <span className="text-sm text-muted-foreground">{distance}px</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={distance}
                  onChange={(e) => setDistance(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium text-foreground">Intensity (Contrast)</label>
                  <span className="text-sm text-muted-foreground">{intensity}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="60"
                  value={intensity}
                  onChange={(e) => setIntensity(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium text-foreground">Blur</label>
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

            </div>
          </div>
        </div>

        {/* Preview & Code */}
        <div className="lg:col-span-7 space-y-6 flex flex-col h-full">
          {/* Visual Preview */}
          <div 
            className="rounded-2xl border border-border overflow-hidden relative flex items-center justify-center min-h-[450px] transition-colors duration-300"
            style={{ backgroundColor: color }}
          >
            <div style={boxStyle} className="transition-all duration-300"></div>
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
