"use client";

import React, { useState, useCallback, useRef } from "react";
import { useDropzone } from "react-dropzone";
import ToolLayout from "@/components/ToolLayout";

export default function SvgToPngTool() {
  const [svgDataUrl, setSvgDataUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [width, setWidth] = useState<number>(512);
  const [height, setHeight] = useState<number>(512);
  const [keepAspect, setKeepAspect] = useState(true);
  const [originalAspect, setOriginalAspect] = useState<number>(1);
  const [bgColor, setBgColor] = useState("transparent");

  const [isConverting, setIsConverting] = useState(false);
  const [pngUrl, setPngUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      
      if (!file.type.includes('svg')) {
        setError("Please upload a valid SVG file.");
        return;
      }

      setFileName(file.name.replace(/\.svg$/i, ''));
      setError(null);
      setPngUrl(null);

      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          const result = e.target.result as string;
          setSvgDataUrl(result);
          
          // Try to extract original width and height
          const img = new Image();
          img.onload = () => {
            if (img.width && img.height) {
              setWidth(img.width);
              setHeight(img.height);
              setOriginalAspect(img.width / img.height);
            }
          };
          img.src = result;
        }
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/svg+xml': ['.svg']
    },
    maxFiles: 1,
  });

  const handleWidthChange = (val: number) => {
    setWidth(val);
    if (keepAspect && originalAspect) {
      setHeight(Math.round(val / originalAspect));
    }
  };

  const handleHeightChange = (val: number) => {
    setHeight(val);
    if (keepAspect && originalAspect) {
      setWidth(Math.round(val * originalAspect));
    }
  };

  const convertSvgToPng = () => {
    if (!svgDataUrl) return;
    setIsConverting(true);
    setPngUrl(null);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      setError("Failed to get canvas context.");
      setIsConverting(false);
      return;
    }

    const img = new Image();
    img.onload = () => {
      // Draw background if not transparent
      if (bgColor !== "transparent") {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, width, height);
      }
      
      ctx.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL("image/png");
      setPngUrl(dataUrl);
      setIsConverting(false);
    };
    img.onerror = () => {
      setError("Failed to render SVG. It might contain unsupported external resources.");
      setIsConverting(false);
    };
    img.src = svgDataUrl;
  };

  const reset = () => {
    setSvgDataUrl(null);
    setPngUrl(null);
    setError(null);
  };

  return (
    <ToolLayout
      title="SVG to PNG Converter"
      description="Convert infinitely scalable SVG vector images into standard PNG raster images with a specified transparent background."
      slug="svg-to-png"
      howToUse={[
        "Upload your SVG file.",
        "Set your desired output width and height in pixels.",
        "Choose a background color (or leave it transparent).",
        "Click 'Convert to PNG'.",
        "Download your generated PNG file."
      ]}
      features={[
        "Lossless upscaling before rendering",
        "Maintain aspect ratio locking",
        "Custom solid background colors or transparent backgrounds",
        "100% private in-browser conversion (no uploads to external servers)"
      ]}
      faqs={[
        {
          question: "Why should I convert SVG to PNG?",
          answer: "While SVGs are great for the web, many platforms (like social media, email clients, and presentation software) do not support SVG uploads. A high-quality PNG is universally accepted."
        },
        {
          question: "Is there a resolution limit?",
          answer: "Because SVGs are vector-based, you can output a PNG at any resolution (e.g., 4000x4000px) and it will remain perfectly crisp without any pixelation."
        }
      ]}
    >
      <div className="mx-auto max-w-4xl space-y-8">
        {error && (
          <div className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive border border-destructive/20 flex items-center gap-2">
            <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        {!svgDataUrl ? (
          <div
            {...getRootProps()}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-12 text-center transition-colors cursor-pointer min-h-[300px] ${
              isDragActive
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary hover:bg-muted/50"
            }`}
          >
            <input {...getInputProps()} />
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </div>
            <h3 className="mb-2 text-xl font-semibold text-foreground">
              {isDragActive ? "Drop SVG here" : "Upload SVG File"}
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              Drag and drop your .svg file here, or click to browse your files.
            </p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-8 items-start">
            {/* Settings */}
            <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div>
                  <h3 className="font-semibold text-foreground">Export Settings</h3>
                  <p className="text-xs text-muted-foreground mt-1 truncate max-w-[200px]">{fileName}.svg</p>
                </div>
                <button onClick={reset} className="text-xs text-primary hover:underline">
                  Change File
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Width (px)</label>
                    <input
                      type="number"
                      value={width}
                      onChange={(e) => handleWidthChange(parseInt(e.target.value) || 0)}
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Height (px)</label>
                    <input
                      type="number"
                      value={height}
                      onChange={(e) => handleHeightChange(parseInt(e.target.value) || 0)}
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 py-1">
                  <input
                    type="checkbox"
                    id="keepAspect"
                    checked={keepAspect}
                    onChange={(e) => setKeepAspect(e.target.checked)}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <label htmlFor="keepAspect" className="text-sm font-medium text-foreground cursor-pointer">
                    Constrain proportions
                  </label>
                </div>

                <div className="pt-2 border-t border-border">
                  <label className="mb-2 block text-sm font-medium text-foreground">Background Color</label>
                  <div className="flex items-center gap-4">
                    <select
                      value={bgColor === "transparent" ? "transparent" : "solid"}
                      onChange={(e) => setBgColor(e.target.value === "transparent" ? "transparent" : "#ffffff")}
                      className="rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="transparent">Transparent</option>
                      <option value="solid">Solid Color</option>
                    </select>
                    {bgColor !== "transparent" && (
                      <input
                        type="color"
                        value={bgColor}
                        onChange={(e) => setBgColor(e.target.value)}
                        className="h-9 w-16 cursor-pointer rounded border border-border"
                      />
                    )}
                  </div>
                </div>

                <button
                  onClick={convertSvgToPng}
                  disabled={isConverting}
                  className="w-full mt-4 flex items-center justify-center gap-2 rounded-xl bg-primary px-8 py-3.5 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20 disabled:opacity-50"
                >
                  {isConverting ? "Converting..." : "Convert to PNG"}
                </button>
              </div>
            </div>

            {/* Preview & Results */}
            <div className="space-y-6">
              {!pngUrl ? (
                <div className="rounded-2xl border border-border bg-muted/30 p-6 flex flex-col items-center justify-center min-h-[350px] shadow-sm relative overflow-hidden">
                  <div className="absolute inset-0 pattern-dots opacity-20"></div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={svgDataUrl} alt="SVG Preview" className="max-w-full max-h-[300px] relative z-10 drop-shadow-sm" />
                </div>
              ) : (
                <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm flex flex-col items-center">
                  <div className="w-full flex items-center justify-between mb-4 border-b border-border pb-2">
                    <h3 className="font-semibold text-foreground text-success flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      Conversion Success
                    </h3>
                  </div>
                  
                  <div className="bg-muted rounded-xl p-4 w-full flex items-center justify-center mb-6 relative overflow-hidden" style={{ minHeight: '200px' }}>
                    {bgColor === "transparent" && <div className="absolute inset-0 pattern-grid opacity-10"></div>}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={pngUrl} alt="Generated PNG" className="max-w-full max-h-[250px] relative z-10 border border-border/50 shadow-sm" style={{ backgroundColor: bgColor !== "transparent" ? bgColor : undefined }} />
                  </div>

                  <a
                    href={pngUrl}
                    download={`${fileName || 'converted'}.png`}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-success text-success-foreground px-8 py-3.5 font-semibold hover:bg-success/90 transition-colors shadow-sm shadow-success/20"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download PNG Image
                  </a>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
