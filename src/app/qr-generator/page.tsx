"use client";

import { useState, useRef } from "react";
import { QRCodeSVG, QRCodeCanvas } from "qrcode.react";
import ToolLayout from "@/components/ToolLayout";

export default function QrGeneratorPage() {
  const [text, setText] = useState("https://toolpilot.site");
  const [size, setSize] = useState(256);
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [level, setLevel] = useState<"L" | "M" | "Q" | "H">("M");
  const [includeMargin, setIncludeMargin] = useState(true);

  // We use a hidden canvas element to generate the PNG download
  const canvasRef = useRef<HTMLDivElement>(null);

  const downloadPng = () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current.querySelector("canvas");
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = "qr-code.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const downloadSvg = () => {
    if (!canvasRef.current) return;
    const svg = canvasRef.current.querySelector("svg");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.download = "qr-code.svg";
    link.href = url;
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 100);
  };

  return (
    <ToolLayout
      title="QR Code Generator"
      description="Generate fully functional QR codes from any text or URL. Customize colors, size, error correction, and download as PNG or SVG."
      slug="qr-generator"
      howToUse={[
        "Enter your text, website URL, WiFi credentials, or contact info into the main input field.",
        "Adjust the size slider to generate a QR code anywhere from 128px up to 512px.",
        "Select an Error Correction Level (L, M, Q, or H) depending on how dense you want the code to be.",
        "Customize the Foreground and Background colors to match your brand or design.",
        "Toggle the 'Include Margin' option to add or remove the standard white quiet zone around the code.",
        "Click 'Download PNG' for a standard image, or 'Download SVG' for a scalable vector graphic perfect for printing.",
      ]}
      features={[
        "Generate 100% real, instantly scannable QR Codes without any expiration dates",
        "Supports URLs, plain text, vCards, WiFi networks, and any string data format",
        "Fully adjustable size and quiet zone margins for professional printing",
        "Customizable foreground and background hex colors via native color picker",
        "Configurable error correction levels (L-7%, M-15%, Q-25%, H-30%)",
        "High-resolution PNG export for digital sharing and websites",
        "Scalable SVG export for infinite scaling in Adobe Illustrator or print media",
        "Works completely offline - no internet connection required after loading",
        "No data is sent to any server, guaranteeing the privacy of your links and data",
      ]}
      faqs={[
        {
          question: "What is a QR code generator and how does it work?",
          answer:
            "A QR code generator is a tool that converts text, URLs, or other data into a two-dimensional barcode. Smartphones and barcode scanners can read this image to quickly open a website, connect to WiFi, or view text.",
        },
        {
          question: "What is the difference between static and dynamic QR codes?",
          answer:
            "Our tool generates Static QR codes. Static codes embed the data directly into the image itself, meaning they never expire and do not require a subscription. Dynamic codes use a redirect URL, which allows tracking but relies on a third-party server staying online.",
        },
        {
          question: "Can I scan these QR codes?",
          answer:
            "Yes! These are fully functional, standard-compliant QR codes that can be scanned instantly by any modern smartphone camera (iOS or Android) or dedicated QR reader app.",
        },
        {
          question: "What is Error Correction Level?",
          answer:
            "Error correction allows a QR code to be readable even if part of it is damaged, dirty, or covered by a logo. 'L' (Low) recovers 7%, while 'H' (High) recovers up to 30% of data. Higher levels result in a denser, more complex looking QR code.",
        },
        {
          question: "Are the QR codes free to use commercially?",
          answer:
            "Absolutely. All QR codes generated here are 100% free for both personal and commercial use without any restrictions, watermarks, or expiration dates.",
        },
        {
          question: "Are free online QR code generators safe?",
          answer:
            "Many free generators secretly inject tracking redirects or sell your data. Our tool is 100% safe because the QR code is generated entirely in your local browser using JavaScript. Your text or URL is never sent to our servers.",
        },
        {
          question: "Should I download PNG or SVG?",
          answer:
            "PNG is an image format that works perfectly for sharing digitally, embedding in emails, or using on websites. SVG is a vector format that can be scaled infinitely without losing quality, making it the preferred choice for billboards, business cards, and professional printing.",
        },
      ]}
    >
      <div className="flex flex-col gap-6 md:flex-row">
        {/* Controls */}
        <div className="flex-1 space-y-4">
          <div>
            <label
              htmlFor="qr-text"
              className="mb-1 block text-sm font-medium text-muted-foreground"
            >
              Text or URL
            </label>
            <textarea
              id="qr-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter text or URL..."
              className="w-full rounded-xl border border-input-border bg-input p-3 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="qr-size"
                className="mb-1 block text-sm font-medium text-muted-foreground"
              >
                Size: {size}px
              </label>
              <input
                id="qr-size"
                type="range"
                min={128}
                max={512}
                step={32}
                value={size}
                onChange={(e) => setSize(parseInt(e.target.value))}
                className="w-full accent-primary mt-2"
              />
            </div>
            <div>
              <label
                htmlFor="error-level"
                className="mb-1 block text-sm font-medium text-muted-foreground"
              >
                Error Correction
              </label>
              <select
                id="error-level"
                value={level}
                onChange={(e) => setLevel(e.target.value as any)}
                className="w-full rounded-xl border border-input-border bg-input px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
              >
                <option value="L">L - Low (7%)</option>
                <option value="M">M - Medium (15%)</option>
                <option value="Q">Q - Quartile (25%)</option>
                <option value="H">H - High (30%)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-muted-foreground">
                Foreground Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="h-9 w-9 cursor-pointer rounded-lg border border-border"
                />
                <span className="font-mono text-sm text-foreground">
                  {fgColor.toUpperCase()}
                </span>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-muted-foreground">
                Background Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-9 w-9 cursor-pointer rounded-lg border border-border"
                />
                <span className="font-mono text-sm text-foreground">
                  {bgColor.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
          
          <div>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-surface p-3 text-sm transition-colors hover:bg-muted">
              <input
                type="checkbox"
                checked={includeMargin}
                onChange={(e) => setIncludeMargin(e.target.checked)}
                className="accent-primary h-4 w-4"
              />
              <span className="font-medium text-foreground">Include Margin (Quiet Zone)</span>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={downloadPng}
              className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
              id="download-qr-png"
            >
              Download PNG
            </button>
            <button
              onClick={downloadSvg}
              className="w-full rounded-xl bg-surface px-4 py-3 text-sm font-medium text-foreground border border-border hover:bg-muted"
              id="download-qr-svg"
            >
              Download SVG
            </button>
          </div>
        </div>

        {/* Preview */}
        <div className="flex flex-col items-center justify-start pt-6 md:pt-0">
          <div className="rounded-2xl border border-border bg-white p-4 shadow-sm" ref={canvasRef}>
            {/* We render SVG for display to be crisp, but also render Canvas invisibly for PNG export */}
            {text ? (
              <>
                <QRCodeSVG
                  value={text}
                  size={Math.min(size, 300)}
                  fgColor={fgColor}
                  bgColor={bgColor}
                  level={level}
                  includeMargin={includeMargin}
                />
                <div className="hidden">
                  <QRCodeCanvas
                    value={text}
                    size={size}
                    fgColor={fgColor}
                    bgColor={bgColor}
                    level={level}
                    includeMargin={includeMargin}
                  />
                </div>
              </>
            ) : (
              <div 
                className="flex items-center justify-center bg-gray-100" 
                style={{ width: Math.min(size, 300), height: Math.min(size, 300) }}
              >
                <span className="text-sm text-gray-400">Enter text to generate</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
