"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function CssGradientTool() {
  const [type, setType] = useState<"linear" | "radial">("linear");
  const [angle, setAngle] = useState(135);
  const [color1, setColor1] = useState("#4f46e5");
  const [color2, setColor2] = useState("#ec4899");
  const [position1, setPosition1] = useState(0);
  const [position2, setPosition2] = useState(100);

  const [cssCode, setCssCode] = useState("");
  const [copied, setCopied] = useState(false);

  const gradientString = type === "linear"
    ? `linear-gradient(${angle}deg, ${color1} ${position1}%, ${color2} ${position2}%)`
    : `radial-gradient(circle, ${color1} ${position1}%, ${color2} ${position2}%)`;

  useEffect(() => {
    setCssCode(`background: ${color1};\nbackground: -webkit-${gradientString};\nbackground: ${gradientString};`);
  }, [gradientString, color1]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(cssCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getRandomGradient = () => {
    const randomColor = () => '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    setColor1(randomColor());
    setColor2(randomColor());
    setAngle(Math.floor(Math.random() * 360));
  };

  return (
    <ToolLayout
      title="CSS Gradient Generator"
      description="Create beautiful linear and radial CSS gradients visually. Generate the cross-browser compatible CSS code instantly."
      slug="css-gradient-generator"
      howToUse={[
        "Choose between a Linear or Radial gradient type.",
        "Pick your two colors and adjust their stop positions.",
        "If using a linear gradient, adjust the angle slider to rotate it.",
        "Click the 'Randomize' button for quick inspiration.",
        "Copy the generated CSS code snippet."
      ]}
      features={[
        "Live full-width gradient preview",
        "Supports both Linear and Radial styles",
        "Generates vendor prefixes for older browsers",
        "One-click random gradient generator"
      ]}
      faqs={[
        {
          question: "What is a CSS gradient?",
          answer: "A CSS gradient lets you display smooth transitions between two or more specified colors. It is applied using the 'background-image' or 'background' property in CSS."
        },
        {
          question: "What is the difference between linear and radial?",
          answer: "A linear gradient transitions colors along a straight line (which you can angle). A radial gradient transitions colors radiating outward from a central point."
        }
      ]}
    >
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-semibold text-foreground">Gradient Settings</h3>
              <button
                onClick={getRandomGradient}
                className="text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Randomize
              </button>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setType("linear")}
                    className={`p-2 text-center rounded-lg border transition-colors text-sm font-medium ${
                      type === "linear" 
                        ? "border-primary bg-primary/10 text-primary ring-1 ring-primary" 
                        : "border-border text-muted-foreground hover:border-foreground bg-surface"
                    }`}
                  >
                    Linear
                  </button>
                  <button
                    onClick={() => setType("radial")}
                    className={`p-2 text-center rounded-lg border transition-colors text-sm font-medium ${
                      type === "radial" 
                        ? "border-primary bg-primary/10 text-primary ring-1 ring-primary" 
                        : "border-border text-muted-foreground hover:border-foreground bg-surface"
                    }`}
                  >
                    Radial
                  </button>
                </div>
              </div>

              {type === "linear" && (
                <div>
                  <div className="flex justify-between mb-1">
                    <label className="text-sm font-medium text-foreground">Angle</label>
                    <span className="text-sm text-muted-foreground">{angle}°</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    value={angle}
                    onChange={(e) => setAngle(parseInt(e.target.value))}
                    className="w-full accent-primary"
                  />
                </div>
              )}

              <div className="p-4 rounded-xl border border-border/50 bg-muted/20 space-y-4">
                <h4 className="text-sm font-semibold text-foreground">Color 1</h4>
                <div className="flex gap-4 items-center">
                  <input
                    type="color"
                    value={color1}
                    onChange={(e) => setColor1(e.target.value)}
                    className="h-10 w-20 rounded cursor-pointer border border-border"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <label className="text-xs font-medium text-muted-foreground">Position</label>
                      <span className="text-xs text-muted-foreground">{position1}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={position1}
                      onChange={(e) => setPosition1(parseInt(e.target.value))}
                      className="w-full accent-primary"
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-border/50 bg-muted/20 space-y-4">
                <h4 className="text-sm font-semibold text-foreground">Color 2</h4>
                <div className="flex gap-4 items-center">
                  <input
                    type="color"
                    value={color2}
                    onChange={(e) => setColor2(e.target.value)}
                    className="h-10 w-20 rounded cursor-pointer border border-border"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <label className="text-xs font-medium text-muted-foreground">Position</label>
                      <span className="text-xs text-muted-foreground">{position2}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={position2}
                      onChange={(e) => setPosition2(parseInt(e.target.value))}
                      className="w-full accent-primary"
                    />
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Preview & Code */}
        <div className="lg:col-span-7 space-y-6 flex flex-col h-full">
          <div 
            className="rounded-2xl border border-border flex items-center justify-center shadow-inner relative overflow-hidden transition-all duration-300"
            style={{ 
              background: gradientString, 
              minHeight: '350px' 
            }}
          >
            {/* Visual indicator of the gradient center/angle could go here */}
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
