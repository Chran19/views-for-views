"use client";

import { useState, useRef, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";
import ImageDropzone from "@/components/ImageDropzone";

interface SavedColor {
  hex: string;
  rgb: string;
}

export default function ColorExtractorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [imgSrc, setImgSrc] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  
  const [hoverColor, setHoverColor] = useState<SavedColor | null>(null);
  const [savedColors, setSavedColors] = useState<SavedColor[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleFileSelect = (selectedFile: File) => {
    if (!selectedFile.type.startsWith("image/")) {
      alert("Please upload an image file.");
      return;
    }
    setFile(selectedFile);
    setSavedColors([]);
    setHoverColor(null);
    const reader = new FileReader();
    reader.addEventListener("load", () => setImgSrc(reader.result?.toString() || ""));
    reader.readAsDataURL(selectedFile);
  };

  // Draw image to invisible canvas when loaded
  const handleImageLoad = () => {
    if (!imgRef.current || !canvasRef.current) return;
    const img = imgRef.current;
    const canvas = canvasRef.current;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(img, 0, 0);
    }
  };

  const rgbToHex = (r: number, g: number, b: number) => {
    return "#" + [r, g, b].map(x => {
      const hex = x.toString(16);
      return hex.length === 1 ? "0" + hex : hex;
    }).join("").toUpperCase();
  };

  const getColorAtPointer = (e: React.MouseEvent<HTMLImageElement>) => {
    if (!imgRef.current || !canvasRef.current) return null;
    
    // Get mouse coordinates relative to the image element
    const rect = imgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Map those coordinates to the natural image size (the canvas size)
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;

    const canvasX = x * scaleX;
    const canvasY = y * scaleY;

    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return null;

    try {
      const pixel = ctx.getImageData(canvasX, canvasY, 1, 1).data;
      // If transparent pixel, return null or white. Let's return the actual RGBA.
      // But we just want RGB for simplicity.
      const r = pixel[0];
      const g = pixel[1];
      const b = pixel[2];
      
      return {
        hex: rgbToHex(r, g, b),
        rgb: `rgb(${r}, ${g}, ${b})`
      };
    } catch (err) {
      // CORS or boundary errors
      return null;
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLImageElement>) => {
    const color = getColorAtPointer(e);
    if (color) setHoverColor(color);
  };

  const handleClick = (e: React.MouseEvent<HTMLImageElement>) => {
    const color = getColorAtPointer(e);
    if (color && !savedColors.find(c => c.hex === color.hex)) {
      setSavedColors([color, ...savedColors].slice(0, 10)); // keep last 10
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <ToolLayout
      title="Color Extractor"
      description="Extract beautiful color palettes from any image. Instantly get HEX and RGB codes by clicking anywhere on your photo."
      slug="color-extractor"
      howToUse={[
        "Step 1: Drag and drop your image into the upload box.",
        "Step 2: Hover your mouse over any part of the image to see a live preview of the exact color.",
        "Step 3: Click on the image to 'save' that color to your palette.",
        "Step 4: Your palette will appear below the image with both HEX and RGB codes.",
        "Step 5: Click any saved HEX or RGB code to instantly copy it to your clipboard."
      ]}
      features={[
        "100% Client-Side: Your photos are never uploaded to our servers",
        "Live color preview on mouse hover",
        "Saves a custom color palette of up to 10 colors",
        "Instantly provides perfectly formatted HEX and RGB codes",
        "One-click copy to clipboard functionality"
      ]}
      faqs={[
        {
          question: "How does the Color Extractor work?",
          answer: "We use the native HTML5 Canvas API to read the exact pixel data of the image directly inside your browser. When you move your mouse, we map your cursor's position to the original image dimensions and extract the RGB values of that specific pixel.",
        },
        {
          question: "Can I extract colors on my mobile phone?",
          answer: "Yes! While you cannot 'hover' on a touchscreen, you can simply tap anywhere on the uploaded image to instantly add that pixel's color to your saved palette.",
        },
        {
          question: "Are my images uploaded to extract colors?",
          answer: "Absolutely not. Because we use your browser's native Canvas API, the entire image and pixel-reading process happens 100% locally on your device. It is completely private.",
        },
        {
          question: "Why do the colors look slightly different than my screen?",
          answer: "Our tool extracts the mathematical, raw RGB data of the pixel. If your computer monitor or phone screen has a custom color profile (like 'vivid mode' or 'night shift'), the color you perceive might look slightly different from the raw mathematical HEX code.",
        },
      ]}
    >
      <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full">
        
        {!file && (
          <ImageDropzone 
            onFileSelect={handleFileSelect}
            title="Upload Image to Extract Colors"
            subtitle="Drag and drop any JPG, PNG, or WEBP file here."
          />
        )}

        {file && imgSrc && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-500 bg-surface p-4 sm:p-6 rounded-3xl border border-border shadow-sm">
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <h3 className="font-bold text-foreground">Hover & Click to Pick</h3>
                {hoverColor && (
                  <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-input rounded-full border border-border">
                    <div className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: hoverColor.hex }}></div>
                    <span className="text-xs font-mono font-bold text-foreground">{hoverColor.hex}</span>
                  </div>
                )}
              </div>
              <button 
                onClick={() => {
                  setFile(null);
                  setImgSrc("");
                  setSavedColors([]);
                  setHoverColor(null);
                }}
                className="text-sm font-semibold text-danger hover:underline"
              >
                Upload Different Image
              </button>
            </div>

            {/* Hidden canvas for pixel data extraction */}
            <canvas ref={canvasRef} className="hidden" />

            {/* Interactive Image Area */}
            <div className="w-full rounded-2xl border-2 border-border overflow-hidden bg-checkerboard flex items-center justify-center bg-input p-2 sm:p-4 cursor-crosshair">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={imgRef}
                alt="Pick color from me"
                src={imgSrc}
                onLoad={handleImageLoad}
                onMouseMove={handleMouseMove}
                onClick={handleClick}
                className="max-h-[60vh] max-w-full object-contain drop-shadow-md"
              />
            </div>

            {/* Saved Palette */}
            {savedColors.length > 0 && (
              <div className="flex flex-col gap-4 mt-4">
                <h4 className="font-bold text-muted-foreground uppercase tracking-widest text-xs">Saved Palette</h4>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                  {savedColors.map((color, idx) => (
                    <div key={idx} className="flex flex-col gap-2 p-3 bg-input rounded-2xl border border-border group animate-in slide-in-from-bottom-4 duration-300">
                      <div 
                        className="w-full aspect-square rounded-xl border border-black/10 shadow-inner"
                        style={{ backgroundColor: color.hex }}
                      ></div>
                      <div className="flex flex-col gap-1">
                        <button 
                          onClick={() => copyToClipboard(color.hex, idx)}
                          className="text-xs font-mono font-bold text-foreground bg-surface hover:bg-muted py-1.5 rounded-lg border border-border transition-colors w-full"
                        >
                          {copiedIndex === idx ? "Copied!" : color.hex}
                        </button>
                        <button 
                          onClick={() => copyToClipboard(color.rgb, idx + 100)} // Hacky way to differentiate copied indices
                          className="text-[10px] font-mono text-muted-foreground hover:text-foreground truncate px-1 transition-colors text-left"
                        >
                          {copiedIndex === (idx + 100) ? "Copied!" : color.rgb}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

      </div>
    </ToolLayout>
  );
}
