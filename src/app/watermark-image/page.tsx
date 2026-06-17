"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import ToolLayout from "@/components/ToolLayout";

export default function WatermarkImageTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [watermarkedUrl, setWatermarkedUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Watermark Settings
  const [text, setText] = useState("© My Watermark");
  const [fontSize, setFontSize] = useState(48);
  const [color, setColor] = useState("#ffffff");
  const [opacity, setOpacity] = useState(0.5);
  const [position, setPosition] = useState<"center" | "bottom-right" | "bottom-left" | "top-right" | "top-left" | "tiled">("bottom-right");

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const f = acceptedFiles[0];
      setFile(f);
      setImageUrl(URL.createObjectURL(f));
      setWatermarkedUrl(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"]
    },
    maxFiles: 1,
  });

  const updatePreview = useCallback(() => {
    if (!imageUrl || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      // Set canvas size to image size for high quality export
      canvas.width = img.width;
      canvas.height = img.height;
      
      // Draw original image
      ctx.drawImage(img, 0, 0);
      
      if (!text) return;

      // Setup Text
      ctx.font = `bold ${fontSize}px Arial, sans-serif`;
      ctx.fillStyle = color;
      ctx.globalAlpha = opacity;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Add slight shadow for better visibility on varied backgrounds
      ctx.shadowColor = "rgba(0,0,0,0.5)";
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;

      const padding = Math.max(img.width * 0.05, 20);

      if (position === "tiled") {
        ctx.textAlign = "left";
        const metrics = ctx.measureText(text);
        const textWidth = metrics.width + 100;
        const textHeight = fontSize + 100;
        
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(-Math.PI / 4);
        
        for (let x = -canvas.width * 2; x < canvas.width * 2; x += textWidth) {
          for (let y = -canvas.height * 2; y < canvas.height * 2; y += textHeight) {
            ctx.fillText(text, x, y);
          }
        }
        
        ctx.rotate(Math.PI / 4);
        ctx.translate(-canvas.width / 2, -canvas.height / 2);
      } else {
        let x = canvas.width / 2;
        let y = canvas.height / 2;

        ctx.textAlign = position.includes("left") ? "left" : position.includes("right") ? "right" : "center";
        
        if (position === "bottom-right") {
          x = canvas.width - padding;
          y = canvas.height - padding;
        } else if (position === "bottom-left") {
          x = padding;
          y = canvas.height - padding;
        } else if (position === "top-right") {
          x = canvas.width - padding;
          y = padding + fontSize/2;
        } else if (position === "top-left") {
          x = padding;
          y = padding + fontSize/2;
        }

        ctx.fillText(text, x, y);
      }

      ctx.globalAlpha = 1.0; // Reset
      
      // Generate exportable URL
      canvas.toBlob((blob) => {
        if (blob) {
          if (watermarkedUrl) URL.revokeObjectURL(watermarkedUrl);
          setWatermarkedUrl(URL.createObjectURL(blob));
        }
      }, file?.type || "image/jpeg", 0.95);
    };
    img.src = imageUrl;
  }, [imageUrl, text, fontSize, color, opacity, position, file]);

  // Debounce the preview update to prevent lag while dragging sliders
  useEffect(() => {
    const timer = setTimeout(() => {
      updatePreview();
    }, 150);
    return () => clearTimeout(timer);
  }, [updatePreview]);

  const reset = () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    if (watermarkedUrl) URL.revokeObjectURL(watermarkedUrl);
    setFile(null);
    setImageUrl(null);
    setWatermarkedUrl(null);
  };

  return (
    <ToolLayout
      title="Add Watermark to Image"
      description="Protect your images by adding custom text watermarks. Easily customize the font size, opacity, color, and position."
      slug="watermark-image"
      howToUse={[
        "Upload the photo you want to protect.",
        "Enter your custom watermark text (like your name or website).",
        "Adjust the size, opacity, and position using the controls.",
        "Click Download to save the watermarked image to your device."
      ]}
      features={[
        "No server uploads — everything happens in your browser",
        "Live preview of changes",
        "Tiled watermark option for maximum protection",
        "Maintains high resolution output"
      ]}
      faqs={[
        {
          question: "Is my image safe?",
          answer: "Yes, 100%. The image is processed entirely within your web browser using HTML5 Canvas. It is never uploaded to any server."
        },
        {
          question: "Can I remove a watermark?",
          answer: "This tool is designed to ADD watermarks to protect your work. We do not provide a tool to remove watermarks as that often violates copyright."
        },
        {
          question: "Does this compress my image?",
          answer: "The tool exports the image at very high quality (95%), but because the browser redraws the image on a canvas, there may be slight re-compression for JPEGs."
        }
      ]}
    >
      <div className="mx-auto max-w-5xl">
        {!file && (
          <div className="max-w-2xl mx-auto">
            <div
              {...getRootProps()}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-12 text-center transition-colors cursor-pointer ${
                isDragActive
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary hover:bg-muted/50"
              }`}
            >
              <input {...getInputProps()} />
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="mb-2 text-xl font-semibold text-foreground">
                {isDragActive ? "Drop image here" : "Select an Image"}
              </h3>
              <p className="text-sm text-muted-foreground">
                or drag and drop it here. Supports JPG, PNG, WEBP.
              </p>
            </div>
          </div>
        )}

        {file && imageUrl && (
          <div className="grid gap-8 lg:grid-cols-12">
            
            {/* Editor Sidebar */}
            <div className="lg:col-span-4 space-y-6 rounded-xl border border-border bg-surface p-6 shadow-sm h-fit">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <h3 className="font-semibold text-foreground">Watermark Settings</h3>
                <button 
                  onClick={reset}
                  className="text-xs font-medium text-muted-foreground hover:text-destructive transition-colors"
                >
                  Change Image
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">Text</label>
                  <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Enter watermark text..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-foreground">Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        className="h-9 w-full cursor-pointer rounded border border-border bg-surface p-1"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-foreground">Opacity: {Math.round(opacity * 100)}%</label>
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.05"
                      value={opacity}
                      onChange={(e) => setOpacity(parseFloat(e.target.value))}
                      className="w-full accent-primary mt-2"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">Size: {fontSize}px</label>
                  <input
                    type="range"
                    min="12"
                    max="300"
                    step="2"
                    value={fontSize}
                    onChange={(e) => setFontSize(parseInt(e.target.value))}
                    className="w-full accent-primary"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">Position</label>
                  <select
                    value={position}
                    onChange={(e) => setPosition(e.target.value as any)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="center">Center</option>
                    <option value="bottom-right">Bottom Right</option>
                    <option value="bottom-left">Bottom Left</option>
                    <option value="top-right">Top Right</option>
                    <option value="top-left">Top Left</option>
                    <option value="tiled">Tiled (Cover Entire Image)</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                {watermarkedUrl ? (
                  <a
                    href={watermarkedUrl}
                    download={`watermarked_${file.name}`}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20 no-underline"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download Image
                  </a>
                ) : (
                  <button disabled className="w-full rounded-xl bg-muted px-4 py-3 font-semibold text-muted-foreground cursor-not-allowed">
                    Processing...
                  </button>
                )}
              </div>
            </div>

            {/* Preview Area */}
            <div className="lg:col-span-8 rounded-xl border border-border bg-muted/30 p-2 sm:p-4 flex flex-col justify-center items-center overflow-hidden h-[500px] lg:h-[700px]">
              <div className="w-full h-full relative flex items-center justify-center">
                {/* We use a hidden canvas to do the actual high-res drawing */}
                <canvas ref={canvasRef} className="hidden" />
                
                {/* We display the generated Blob URL as an image so it scales responsively via CSS */}
                {watermarkedUrl ? (
                  <img 
                    src={watermarkedUrl} 
                    alt="Watermark Preview" 
                    className="max-w-full max-h-full object-contain rounded-md shadow-md border border-border bg-surface"
                  />
                ) : (
                  <div className="animate-pulse text-muted-foreground flex flex-col items-center gap-2">
                    <svg className="h-8 w-8 animate-spin" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Generating preview...</span>
                  </div>
                )}
              </div>
            </div>

          </div>
        )}
      </div>
    </ToolLayout>
  );
}
