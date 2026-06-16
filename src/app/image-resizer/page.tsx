"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";
import ImageDropzone from "@/components/ImageDropzone";

export default function ImageResizerPage() {
  const [file, setFile] = useState<File | null>(null);
  const [imageObj, setImageObj] = useState<HTMLImageElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  const [width, setWidth] = useState<number>(0);
  const [height, setHeight] = useState<number>(0);
  const [lockAspectRatio, setLockAspectRatio] = useState(true);
  const [aspectRatio, setAspectRatio] = useState(1);

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);

    const img = new Image();
    img.onload = () => {
      setImageObj(img);
      setWidth(img.width);
      setHeight(img.height);
      setAspectRatio(img.width / img.height);
    };
    img.src = url;
  };

  const handleWidthChange = (val: string) => {
    const w = parseInt(val) || 0;
    setWidth(w);
    if (lockAspectRatio && w > 0) {
      setHeight(Math.round(w / aspectRatio));
    }
  };

  const handleHeightChange = (val: string) => {
    const h = parseInt(val) || 0;
    setHeight(h);
    if (lockAspectRatio && h > 0) {
      setWidth(Math.round(h * aspectRatio));
    }
  };

  const handleDownload = () => {
    if (!imageObj || !file || width <= 0 || height <= 0) return;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(imageObj, 0, 0, width, height);

    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `resized_${width}x${height}_${file.name}`;
        a.click();
        URL.revokeObjectURL(url);
      }
    }, file.type);
  };

  return (
    <ToolLayout
      title="Image Resizer"
      description="Resize images to custom dimensions online. Instantly change the width and height of any image without losing quality."
      slug="image-resizer"
      howToUse={[
        "Step 1: Drag and drop or upload an image into the dropzone.",
        "Step 2: Enter your desired new Width or Height in pixels.",
        "Step 3: Keep 'Lock Aspect Ratio' checked to prevent your image from stretching, or uncheck it for free-form resizing.",
        "Step 4: Preview the dimensions instantly.",
        "Step 5: Click 'Download Resized Image' to save the final file securely to your device."
      ]}
      features={[
        "Drag and drop support for instant uploading",
        "Smart aspect ratio locking prevents warped or stretched photos",
        "100% Private processing: images never touch our servers",
        "Supports JPG, PNG, and WEBP formats natively",
        "Retains original image format upon download",
        "Lightning fast native HTML5 Canvas rendering"
      ]}
      faqs={[
        {
          question: "What does 'Lock Aspect Ratio' mean?",
          answer: "Locking the aspect ratio means that when you change the width, the height automatically adjusts to keep the image in its original proportions. If you uncheck it, you can make an image taller or wider without affecting the other dimension, though this may stretch the image.",
        },
        {
          question: "Are there file size limits?",
          answer: "No! Since the resizing happens entirely inside your own browser's memory, you can upload massive 20MB+ files and they will process instantly without having to wait for a slow upload to a server.",
        },
        {
          question: "Can I resize an image for Instagram or Facebook?",
          answer: "Yes! Simply uncheck 'Lock Aspect Ratio' and type in the exact pixel dimensions required by the social media platform (e.g., 1080x1080 for an Instagram square post).",
        },
        {
          question: "Will I lose image quality?",
          answer: "Resizing an image to be smaller preserves excellent quality. However, 'upscaling' (making an image larger than its original size) will inevitably make the image look slightly blurry or pixelated, as the browser has to invent new pixels to fill the space.",
        },
      ]}
    >
      <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full">
        
        {!file && (
          <ImageDropzone 
            onFileSelect={handleFileSelect}
            title="Upload Image to Resize"
            subtitle="Drag and drop any JPG, PNG, or WEBP file here."
          />
        )}

        {file && previewUrl && (
          <div className="flex flex-col gap-8 animate-in fade-in duration-500">
            
            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-surface p-4 rounded-2xl border border-border shadow-sm">
              <button 
                onClick={() => {
                  setFile(null);
                  setImageObj(null);
                }}
                className="text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
              >
                Upload Different Image
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              
              {/* Preview */}
              <div className="flex flex-col gap-3">
                <h3 className="font-bold text-foreground">Original Preview</h3>
                <div className="aspect-square w-full rounded-2xl border-2 border-border overflow-hidden bg-checkerboard flex items-center justify-center bg-input p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={previewUrl} alt="Preview" className="max-w-full max-h-full object-contain rounded-xl shadow-sm" />
                </div>
              </div>

              {/* Controls */}
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <h3 className="text-xl font-bold text-foreground">Resize Dimensions</h3>
                  <p className="text-sm text-muted-foreground">Original size: {imageObj?.width} x {imageObj?.height} px</p>
                </div>

                <div className="flex flex-col gap-4 p-6 bg-input rounded-2xl border border-border">
                  
                  {/* Social Media Presets */}
                  <div className="flex flex-col gap-2 w-full mb-2">
                    <label className="text-sm font-bold text-foreground">Social Media Presets</label>
                    <select 
                      className="w-full rounded-lg border border-input-border bg-surface px-4 py-3 font-semibold text-foreground focus:border-primary focus:outline-none"
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === "custom") return;
                        const [w, h] = val.split("x").map(Number);
                        setWidth(w);
                        setHeight(h);
                        setLockAspectRatio(false); // Uncheck lock when applying specific platform dimensions
                      }}
                    >
                      <option value="custom">Custom Dimensions</option>
                      <optgroup label="Instagram">
                        <option value="1080x1080">Instagram Square Post (1080 x 1080)</option>
                        <option value="1080x1350">Instagram Portrait (1080 x 1350)</option>
                        <option value="1080x1920">Instagram Story / Reel (1080 x 1920)</option>
                      </optgroup>
                      <optgroup label="YouTube">
                        <option value="1280x720">YouTube Thumbnail (1280 x 720)</option>
                        <option value="2560x1440">YouTube Channel Banner (2560 x 1440)</option>
                      </optgroup>
                      <optgroup label="Facebook">
                        <option value="1200x630">Facebook Shared Image (1200 x 630)</option>
                        <option value="820x312">Facebook Cover (820 x 312)</option>
                      </optgroup>
                      <optgroup label="Twitter / X">
                        <option value="1200x675">Twitter In-Stream Photo (1200 x 675)</option>
                        <option value="1500x500">Twitter Header (1500 x 500)</option>
                      </optgroup>
                      <optgroup label="LinkedIn">
                        <option value="1200x627">LinkedIn Shared Image (1200 x 627)</option>
                        <option value="1128x191">LinkedIn Company Cover (1128 x 191)</option>
                      </optgroup>
                    </select>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex flex-col gap-2 w-full">
                      <label className="text-sm font-bold text-foreground">Width (px)</label>
                      <input 
                        type="number" 
                        min="1"
                        value={width || ""}
                        onChange={(e) => handleWidthChange(e.target.value)}
                        className="w-full rounded-lg border border-input-border bg-surface px-4 py-3 text-lg font-bold text-foreground focus:border-primary focus:outline-none"
                      />
                    </div>
                    
                    <div className="flex flex-col justify-end pb-3 text-muted-foreground">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m3 15 2 2 4-4"/>
                      </svg>
                    </div>

                    <div className="flex flex-col gap-2 w-full">
                      <label className="text-sm font-bold text-foreground">Height (px)</label>
                      <input 
                        type="number" 
                        min="1"
                        value={height || ""}
                        onChange={(e) => handleHeightChange(e.target.value)}
                        className="w-full rounded-lg border border-input-border bg-surface px-4 py-3 text-lg font-bold text-foreground focus:border-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-3 cursor-pointer mt-2 group">
                    <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${lockAspectRatio ? "bg-primary border-primary text-primary-foreground" : "border-muted-foreground bg-surface group-hover:border-primary"}`}>
                      {lockAspectRatio && (
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                      )}
                    </div>
                    <span className="font-semibold text-foreground select-none">Lock Aspect Ratio</span>
                    <input 
                      type="checkbox" 
                      className="hidden" 
                      checked={lockAspectRatio} 
                      onChange={(e) => setLockAspectRatio(e.target.checked)} 
                    />
                  </label>

                </div>

                <button 
                  onClick={handleDownload}
                  disabled={width <= 0 || height <= 0}
                  className="w-full mt-auto px-6 py-4 bg-primary text-primary-foreground text-lg font-black uppercase tracking-wider rounded-xl hover:bg-primary-hover active:scale-95 transition-all shadow-lg disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>
                  </svg>
                  Download Resized Image
                </button>

              </div>
            </div>

          </div>
        )}

      </div>
    </ToolLayout>
  );
}
