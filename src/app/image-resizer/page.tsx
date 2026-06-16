"use client";

import { useState, useEffect, useRef } from "react";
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
  
  const [estimatedSize, setEstimatedSize] = useState<number | null>(null);
  const [outputFormat, setOutputFormat] = useState<"auto" | "image/jpeg" | "image/png" | "image/webp">("auto");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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
      setEstimatedSize(selectedFile.size);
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

  const applyPercentageScale = (percent: number) => {
     if (!imageObj) return;
     const w = Math.round(imageObj.width * (percent / 100));
     const h = Math.round(imageObj.height * (percent / 100));
     setWidth(w);
     setHeight(h);
  };

  // Estimate file size whenever dimensions or format change
  useEffect(() => {
     if (!imageObj || !file || width <= 0 || height <= 0) return;
     
     const delay = setTimeout(() => {
        let canvas = canvasRef.current;
        if (!canvas) {
           canvas = document.createElement("canvas");
           canvasRef.current = canvas;
        }
        
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(imageObj, 0, 0, width, height);
        
        let targetFormat = outputFormat;
        if (targetFormat === "auto") targetFormat = file.type as any;
        
        // JPEG doesn't support transparency, fill white bg if converting from PNG
        if (targetFormat === "image/jpeg" && file.type === "image/png") {
           ctx.globalCompositeOperation = "destination-over";
           ctx.fillStyle = "#ffffff";
           ctx.fillRect(0, 0, width, height);
           ctx.globalCompositeOperation = "source-over";
        }

        canvas.toBlob((blob) => {
           if (blob) setEstimatedSize(blob.size);
        }, targetFormat, 0.85); // 85% quality for estimate

     }, 300); // Debounce

     return () => clearTimeout(delay);
  }, [width, height, imageObj, file, outputFormat]);

  const handleDownload = () => {
    if (!imageObj || !file || width <= 0 || height <= 0) return;

    let canvas = canvasRef.current;
    if (!canvas) {
       canvas = document.createElement("canvas");
    }

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(imageObj, 0, 0, width, height);

    let targetFormat = outputFormat;
    if (targetFormat === "auto") targetFormat = file.type as any;

    if (targetFormat === "image/jpeg" && file.type === "image/png") {
       ctx.globalCompositeOperation = "destination-over";
       ctx.fillStyle = "#ffffff";
       ctx.fillRect(0, 0, width, height);
    }

    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        const ext = targetFormat.split("/")[1];
        a.download = `resized_${width}x${height}_${file.name.replace(/\.[^/.]+$/, "")}.${ext}`;
        a.click();
        URL.revokeObjectURL(url);
      }
    }, targetFormat, 0.9); // 90% quality for actual download
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <ToolLayout
      title="Advanced Image Resizer"
      description="Resize images to custom dimensions online. Instantly change the width, height, and format of any image without losing quality."
      slug="image-resizer"
      howToUse={[
        "Step 1: Drag and drop or upload an image into the dropzone.",
        "Step 2: Enter your desired new Width or Height in pixels, or use the quick Percentage buttons.",
        "Step 3: Keep 'Lock Aspect Ratio' checked to prevent stretching, or uncheck it for free-form resizing.",
        "Step 4: Select an output format (JPG, PNG, or WebP) if you wish to convert it at the same time.",
        "Step 5: Click 'Download Resized Image' to instantly save the file."
      ]}
      features={[
        "Real-Time Size Estimation: Instantly see exactly how large your new file will be before downloading.",
        "Quick Percentage Scalers: Shrink an image by 25%, 50%, or 75% with a single click.",
        "Format Auto-Conversion: Convert transparent PNGs into standard JPGs seamlessly with automatic background fill.",
        "Social Media Presets: Instantly load exact dimensions for Instagram, YouTube, and Twitter.",
        "100% Private Engine: Your heavy images are processed locally on your hardware and never uploaded to a server."
      ]}
      faqs={[
        {
          question: "What does 'Lock Aspect Ratio' mean?",
          answer: "Locking the aspect ratio means that when you change the width, the height automatically adjusts to keep the image in its original proportions."
        },
        {
          question: "Are there file size limits?",
          answer: "No! Since the resizing happens entirely inside your own browser's memory, you can upload massive 20MB+ files and they will process instantly."
        },
        {
          question: "Will I lose image quality?",
          answer: "Resizing an image to be smaller preserves excellent quality. However, 'upscaling' (making an image larger) will inevitably make the image look blurry as the browser has to invent new pixels."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full">
        
        {!file && (
          <div className="bg-card p-4 sm:p-8 rounded-3xl border border-border shadow-lg">
             <ImageDropzone 
               onFileSelect={handleFileSelect}
               title="Upload Image to Resize"
               subtitle="Drag and drop any JPG, PNG, or WEBP file here."
             />
          </div>
        )}

        {file && previewUrl && (
          <div className="flex flex-col lg:flex-row gap-8 items-start animate-in zoom-in-95 duration-500">
            
            {/* Left Column: Preview & Stats */}
            <div className="flex flex-col gap-6 w-full lg:max-w-md">
               
               <div className="flex flex-col p-6 rounded-3xl border border-border bg-card shadow-sm">
                 <div className="flex justify-between items-center pb-4 border-b border-border mb-4">
                    <h2 className="text-xl font-black text-foreground">Live Preview</h2>
                    <button onClick={() => { setFile(null); setImageObj(null); }} className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground hover:text-danger bg-surface px-3 py-1.5 rounded-lg border border-border transition-colors">
                       Clear Image
                    </button>
                 </div>
                 
                 <div className="aspect-square w-full rounded-2xl border-2 border-border overflow-hidden bg-checkerboard flex items-center justify-center bg-input p-4 relative group">
                   {/* eslint-disable-next-line @next/next/no-img-element */}
                   <img src={previewUrl} alt="Preview" className="max-w-full max-h-full object-contain rounded-xl shadow-sm transition-transform duration-300 group-hover:scale-105" />
                 </div>
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1 p-5 rounded-2xl bg-surface border border-border shadow-sm">
                     <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Original Size</span>
                     <span className="text-2xl font-black text-foreground">{formatSize(file.size)}</span>
                     <span className="text-xs text-muted-foreground mt-1 font-mono">{imageObj?.width} x {imageObj?.height}</span>
                  </div>
                  <div className={`flex flex-col gap-1 p-5 rounded-2xl border shadow-sm transition-colors ${estimatedSize && estimatedSize > file.size ? 'bg-danger/10 border-danger/30 text-danger' : 'bg-primary border-primary text-primary-foreground'}`}>
                     <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Est. New Size</span>
                     <span className="text-2xl font-black">{estimatedSize ? formatSize(estimatedSize) : "Calc..."}</span>
                     <span className="text-xs opacity-80 mt-1 font-mono">{width} x {height}</span>
                  </div>
               </div>

            </div>

            {/* Right Column: Controls */}
            <div className="flex flex-col gap-6 flex-1 w-full rounded-3xl border border-border bg-card p-6 md:p-8 shadow-lg">
               <h2 className="text-xl font-black text-foreground flex items-center gap-2 mb-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg>
                  Resizer Settings
               </h2>

               <div className="flex flex-col gap-4 p-6 bg-surface rounded-2xl border border-border shadow-inner">
                 
                 {/* Quick Scalers */}
                 <div className="flex flex-col gap-2 w-full mb-2">
                   <label className="text-[10px] font-bold uppercase tracking-widest text-primary ml-1">Quick Percentage Scale</label>
                   <div className="grid grid-cols-4 gap-2">
                      <button onClick={() => applyPercentageScale(25)} className="py-2.5 text-xs font-bold rounded-xl border border-border bg-card hover:bg-primary/10 hover:border-primary/30 transition-colors">25%</button>
                      <button onClick={() => applyPercentageScale(50)} className="py-2.5 text-xs font-bold rounded-xl border border-border bg-card hover:bg-primary/10 hover:border-primary/30 transition-colors">50%</button>
                      <button onClick={() => applyPercentageScale(75)} className="py-2.5 text-xs font-bold rounded-xl border border-border bg-card hover:bg-primary/10 hover:border-primary/30 transition-colors">75%</button>
                      <button onClick={() => applyPercentageScale(100)} className="py-2.5 text-xs font-bold rounded-xl border border-border bg-card hover:bg-primary/10 hover:border-primary/30 transition-colors">Original</button>
                   </div>
                 </div>

                 {/* Presets */}
                 <div className="flex flex-col gap-2 w-full mt-2">
                   <label className="text-[10px] font-bold uppercase tracking-widest text-primary ml-1">Social Media Presets</label>
                   <select 
                     className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-sm font-bold text-foreground focus:border-primary focus:outline-none cursor-pointer"
                     onChange={(e) => {
                       const val = e.target.value;
                       if (val === "custom") return;
                       const [w, h] = val.split("x").map(Number);
                       setWidth(w);
                       setHeight(h);
                       setLockAspectRatio(false); 
                     }}
                   >
                     <option value="custom">-- Select Target Platform --</option>
                     <optgroup label="Instagram">
                       <option value="1080x1080">Instagram Square (1080x1080)</option>
                       <option value="1080x1350">Instagram Portrait (1080x1350)</option>
                       <option value="1080x1920">Instagram Story/Reel (1080x1920)</option>
                     </optgroup>
                     <optgroup label="YouTube">
                       <option value="1280x720">YouTube Thumbnail (1280x720)</option>
                       <option value="2560x1440">YouTube Banner (2560x1440)</option>
                     </optgroup>
                     <optgroup label="Web">
                       <option value="1920x1080">Full HD (1920x1080)</option>
                       <option value="1280x720">HD (1280x720)</option>
                     </optgroup>
                   </select>
                 </div>
               </div>

               {/* Manual Inputs */}
               <div className="flex flex-col sm:flex-row items-center gap-4 relative">
                 <div className="flex flex-col gap-2 w-full">
                   <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Width (px)</label>
                   <input 
                     type="number" min="1" value={width || ""} onChange={(e) => handleWidthChange(e.target.value)}
                     className="w-full rounded-2xl border-2 border-input-border bg-input px-6 py-4 text-2xl font-black text-center text-foreground focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all shadow-inner"
                   />
                 </div>
                 
                 <div className="flex flex-col items-center justify-center pt-6 text-muted-foreground">
                   <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                     <path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m3 15 2 2 4-4"/>
                   </svg>
                 </div>

                 <div className="flex flex-col gap-2 w-full">
                   <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Height (px)</label>
                   <input 
                     type="number" min="1" value={height || ""} onChange={(e) => handleHeightChange(e.target.value)}
                     className="w-full rounded-2xl border-2 border-input-border bg-input px-6 py-4 text-2xl font-black text-center text-foreground focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all shadow-inner"
                   />
                 </div>
               </div>

               <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl border border-border bg-surface mt-2">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all shadow-sm ${lockAspectRatio ? "bg-primary border-primary text-primary-foreground" : "bg-card border-input-border group-hover:border-primary"}`}>
                      {lockAspectRatio && (
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                      )}
                    </div>
                    <div className="flex flex-col">
                       <span className="text-sm font-black text-foreground">Lock Aspect Ratio</span>
                       <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Prevents stretching</span>
                    </div>
                    <input type="checkbox" className="hidden" checked={lockAspectRatio} onChange={(e) => setLockAspectRatio(e.target.checked)} />
                  </label>

                  <div className="h-10 w-px bg-border hidden sm:block"></div>

                  <div className="flex items-center gap-3 w-full sm:w-auto">
                     <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground shrink-0">Format Output:</label>
                     <select value={outputFormat} onChange={(e) => setOutputFormat(e.target.value as any)} className="w-full rounded-lg border border-input-border bg-input px-3 py-2 text-xs font-bold text-foreground focus:border-primary focus:outline-none cursor-pointer">
                        <option value="auto">Auto (Keep Original)</option>
                        <option value="image/jpeg">Convert to JPG</option>
                        <option value="image/png">Convert to PNG</option>
                        <option value="image/webp">Convert to WebP</option>
                     </select>
                  </div>
               </div>

               <button 
                 onClick={handleDownload}
                 disabled={width <= 0 || height <= 0}
                 className="w-full mt-4 px-6 py-5 bg-primary text-primary-foreground text-xl font-black uppercase tracking-widest rounded-full hover:bg-primary-hover active:scale-95 transition-all shadow-xl disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-3"
               >
                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                   <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>
                 </svg>
                 Download Image
               </button>

            </div>

          </div>
        )}

      </div>
    </ToolLayout>
  );
}
