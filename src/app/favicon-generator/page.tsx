"use client";

import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import ToolLayout from "@/components/ToolLayout";

type GeneratedIcon = {
  size: number;
  name: string;
  url: string;
  code: string;
};

export default function FaviconGeneratorTool() {
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [generatedIcons, setGeneratedIcons] = useState<GeneratedIcon[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      
      // Validate image
      if (!file.type.startsWith('image/')) {
        setError("Please upload a valid image file (PNG, JPG, SVG).");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setSourceImage(e.target.result as string);
          setError(null);
          setGeneratedIcons([]); // Reset previous
        }
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.svg', '.webp']
    },
    maxFiles: 1,
  });

  const generateFavicons = async () => {
    if (!sourceImage) return;
    setIsGenerating(true);

    try {
      const img = new Image();
      img.src = sourceImage;
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      const sizes = [
        { size: 16, name: "favicon-16x16.png", code: '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">' },
        { size: 32, name: "favicon-32x32.png", code: '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">' },
        { size: 180, name: "apple-touch-icon.png", code: '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">' },
        { size: 192, name: "android-chrome-192x192.png", code: '<link rel="icon" type="image/png" sizes="192x192" href="/android-chrome-192x192.png">' },
        { size: 512, name: "android-chrome-512x512.png", code: '<link rel="icon" type="image/png" sizes="512x512" href="/android-chrome-512x512.png">' },
      ];

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      
      if (!ctx) throw new Error("Could not get canvas context");

      const results: GeneratedIcon[] = [];

      for (const config of sizes) {
        canvas.width = config.size;
        canvas.height = config.size;
        
        // Clear canvas
        ctx.clearRect(0, 0, config.size, config.size);
        
        // Draw image resized
        ctx.drawImage(img, 0, 0, config.size, config.size);
        
        const dataUrl = canvas.toDataURL("image/png");
        results.push({
          size: config.size,
          name: config.name,
          url: dataUrl,
          code: config.code
        });
      }

      setGeneratedIcons(results);
    } catch (err) {
      console.error(err);
      setError("Failed to generate favicons. Make sure the image is valid.");
    } finally {
      setIsGenerating(false);
    }
  };

  const reset = () => {
    setSourceImage(null);
    setGeneratedIcons([]);
    setError(null);
  };

  return (
    <ToolLayout
      title="Favicon Generator"
      description="Convert your logo into web-ready favicons for all devices, including modern PNG icons, Apple Touch icons, and Android sizes."
      slug="favicon-generator"
      howToUse={[
        "Upload a square image of your logo (PNG, JPG, or SVG).",
        "Click the 'Generate Favicons' button.",
        "Download the specifically sized PNG files.",
        "Copy the provided HTML code and paste it into the <head> of your website."
      ]}
      features={[
        "Generates modern PNG favicons (16x16, 32x32)",
        "Includes Apple Touch Icon (180x180)",
        "Includes Android Chrome Icons (192x192, 512x512)",
        "100% secure client-side processing (no uploads)"
      ]}
      faqs={[
        {
          question: "Why don't you generate .ico files?",
          answer: "Modern web browsers haven't required .ico files for years. A standard 32x32 PNG file is universally supported and often results in better image quality and transparency."
        },
        {
          question: "What is an Apple Touch Icon?",
          answer: "When an iOS user bookmarks your website or adds it to their home screen, Apple devices look for the 'apple-touch-icon' to use as the app icon."
        },
        {
          question: "What size should my original logo be?",
          answer: "For best results, upload a perfectly square image that is at least 512x512 pixels. If it's not square, the generator will squish or stretch the image to fit."
        }
      ]}
    >
      <div className="mx-auto max-w-4xl">
        {error && (
          <div className="mb-6 rounded-xl bg-destructive/10 p-4 text-sm text-destructive border border-destructive/20 flex items-center gap-2">
            <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        {!sourceImage ? (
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
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="mb-2 text-xl font-semibold text-foreground">
              {isDragActive ? "Drop image here" : "Upload Logo Image"}
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              Drag and drop your image here, or click to browse. Square images (512x512) work best.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Preview and Controls */}
            <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 flex flex-col sm:flex-row gap-8 items-center shadow-sm">
              <div className="w-40 h-40 rounded-xl overflow-hidden border-2 border-border/50 bg-muted flex-shrink-0 flex items-center justify-center relative group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sourceImage} alt="Source" className="max-w-full max-h-full object-contain" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button onClick={reset} className="text-white text-xs font-medium px-3 py-1.5 rounded-lg border border-white/20 hover:bg-white/20">
                    Change Image
                  </button>
                </div>
              </div>
              
              <div className="flex-1 text-center sm:text-left space-y-4">
                <div>
                  <h3 className="text-xl font-semibold text-foreground">Image Ready</h3>
                  <p className="text-sm text-muted-foreground mt-1">We'll generate all standard favicon sizes for modern web browsers and mobile devices.</p>
                </div>
                
                {generatedIcons.length === 0 && (
                  <button
                    onClick={generateFavicons}
                    disabled={isGenerating}
                    className="w-full sm:w-auto rounded-xl bg-primary px-8 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20 disabled:opacity-50"
                  >
                    {isGenerating ? "Generating..." : "Generate Favicons"}
                  </button>
                )}
              </div>
            </div>

            {/* Results */}
            {generatedIcons.length > 0 && (
              <div className="grid gap-8 lg:grid-cols-2 items-start">
                {/* Download List */}
                <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm">
                  <div className="bg-muted/50 px-5 py-3 border-b border-border">
                    <h3 className="font-semibold text-foreground">Download Icons</h3>
                  </div>
                  <div className="divide-y divide-border">
                    {generatedIcons.map((icon, idx) => (
                      <div key={idx} className="p-4 flex items-center justify-between hover:bg-muted/20 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded bg-muted flex items-center justify-center border border-border/50 p-1">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={icon.url} alt={icon.name} style={{ width: Math.min(icon.size, 40), height: Math.min(icon.size, 40) }} />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-foreground">{icon.name}</div>
                            <div className="text-xs text-muted-foreground">{icon.size}x{icon.size} pixels</div>
                          </div>
                        </div>
                        <a
                          href={icon.url}
                          download={icon.name}
                          className="p-2 rounded-lg text-primary hover:bg-primary/10 transition-colors"
                          title={`Download ${icon.name}`}
                        >
                          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                        </a>
                      </div>
                    ))}
                  </div>
                </div>

                {/* HTML Code */}
                <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sticky top-6">
                  <h3 className="font-semibold text-foreground mb-4">HTML Code</h3>
                  <p className="text-sm text-muted-foreground mb-4">Add this code to the <code>&lt;head&gt;</code> section of your HTML document after uploading the images to your root directory.</p>
                  
                  <div className="relative">
                    <pre className="p-4 rounded-xl border border-border/50 bg-muted/30 text-xs font-mono overflow-auto text-foreground leading-relaxed">
                      {generatedIcons.map(icon => icon.code).join('\n')}
                    </pre>
                    <button
                      onClick={() => {
                        const code = generatedIcons.map(i => i.code).join('\n');
                        navigator.clipboard.writeText(code);
                      }}
                      className="absolute top-2 right-2 p-2 rounded-lg bg-background/80 backdrop-blur-sm border border-border hover:bg-muted text-muted-foreground transition-colors"
                      title="Copy code"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
