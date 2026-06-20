"use client";

import { useState, useEffect, useRef } from "react";
import ToolLayout from "@/components/ToolLayout";
import ImageDropzone from "@/components/ImageDropzone";

export default function ImageCompressorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [imageObj, setImageObj] = useState<HTMLImageElement | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null);
  
  // Settings
  const [quality, setQuality] = useState(70);
  const [outputFormat, setOutputFormat] = useState<"auto" | "image/jpeg" | "image/webp">("auto");
  const [resizeMode, setResizeMode] = useState<"none" | "width" | "percentage">("none");
  const [resizeWidth, setResizeWidth] = useState(1920);
  const [resizePercent, setResizePercent] = useState(50);
  
  const [isCompressing, setIsCompressing] = useState(false);
  const [sliderPos, setSliderPos] = useState(50);
  
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleFileSelect = (selectedFile: File) => {
    if (originalUrl) URL.revokeObjectURL(originalUrl);
    if (compressedUrl) URL.revokeObjectURL(compressedUrl);

    setFile(selectedFile);
    const url = URL.createObjectURL(selectedFile);
    setOriginalUrl(url);

    const img = new Image();
    img.onload = () => setImageObj(img);
    img.src = url;
  };

  useEffect(() => {
    return () => {
      if (originalUrl) URL.revokeObjectURL(originalUrl);
      if (compressedUrl) URL.revokeObjectURL(compressedUrl);
    };
  }, [originalUrl, compressedUrl]);

  useEffect(() => {
    if (imageObj && file) {
      compressImage();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageObj, quality, outputFormat, resizeMode, resizeWidth, resizePercent]);

  const compressImage = () => {
    if (!imageObj || !file) return;
    setIsCompressing(true);

    setTimeout(() => {
      let canvas = canvasRef.current;
      if (!canvas) {
         canvas = document.createElement("canvas");
         canvasRef.current = canvas;
      }
      
      let finalWidth = imageObj.width;
      let finalHeight = imageObj.height;

      if (resizeMode === "width" && finalWidth > resizeWidth) {
         const ratio = resizeWidth / finalWidth;
         finalWidth = resizeWidth;
         finalHeight = finalHeight * ratio;
      } else if (resizeMode === "percentage") {
         finalWidth = finalWidth * (resizePercent / 100);
         finalHeight = finalHeight * (resizePercent / 100);
      }

      canvas.width = finalWidth;
      canvas.height = finalHeight;
      const ctx = canvas.getContext("2d");
      
      if (!ctx) {
        setIsCompressing(false);
        return;
      }
      
      let outType: string = outputFormat;
      if (outType === "auto") {
         outType = file.type === "image/png" ? "image/webp" : file.type;
      }

      // Clear canvas (important for transparency if drawing multiple times)
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // If converting to JPEG, fill with white to prevent transparent areas from turning black
      if (outType === "image/jpeg") {
         ctx.fillStyle = "#FFFFFF";
         ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      
      ctx.drawImage(imageObj, 0, 0, finalWidth, finalHeight);

      canvas.toBlob(
        (blob) => {
          if (blob) {
            setCompressedBlob(blob);
            if (compressedUrl) URL.revokeObjectURL(compressedUrl);
            setCompressedUrl(URL.createObjectURL(blob));
          }
          setIsCompressing(false);
        },
        outType,
        quality / 100
      );
    }, 50);
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["B", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const calculateSavings = () => {
    if (!file || !compressedBlob) return 0;
    const saved = file.size - compressedBlob.size;
    return ((saved / file.size) * 100).toFixed(1);
  };

  const getExt = () => {
     if (!file) return "jpg";
     if (outputFormat === "auto") return file.type === "image/png" ? "webp" : file.type.split("/")[1];
     return outputFormat.split("/")[1];
  };

  return (
    <ToolLayout
      title="Advanced Image Compressor"
      description="Compress, resize, and convert your JPG, PNG, and WEBP images instantly. Reduce file sizes by up to 90% without losing quality, entirely in your browser."
      slug="image-compressor"
      howToUse={[
        "Step 1: Drag and drop your image into the dropzone.",
        "Step 2: Use the main Quality slider to balance file size against visual clarity.",
        "Step 3: Toggle 'Advanced Settings' if you need to physically resize the dimensions or force WebP conversion.",
        "Step 4: Use the interactive Before/After slider on the image to inspect the quality.",
        "Step 5: Click Download to save the perfectly optimized image."
      ]}
      features={[
        "100% Client-Side Engine: Images are processed securely in your browser and never uploaded.",
        "Dimension Resizer: Shrink massive 4K images down to manageable widths automatically.",
        "WebP Auto-Conversion: Converts heavy PNGs into modern WebP format for massive savings while keeping transparency.",
        "Interactive Comparison: Drag the center handle to see exactly what you lose vs what you keep.",
        "Real-Time Metrics: Watch the File Size and Saved Percentage update instantly as you tweak settings."
      ]}
      faqs={[
        {
          question: "How does the image compressor work without a server?",
          answer: "We use modern HTML5 Canvas technology built directly into your web browser. When you upload a photo, your browser redraws the image and applies native compression algorithms natively."
        },
        {
          question: "Is it safe to compress private or sensitive photos here?",
          answer: "Absolutely. Because this tool is 100% client-side, your images are never uploaded to the internet. They stay strictly on your local computer or phone's memory."
        },
        {
          question: "Why did my PNG file convert to WEBP?",
          answer: "The standard PNG format is 'lossless', meaning it cannot be compressed using a quality slider. To give you massive file size reductions while still preserving your transparent backgrounds, we automatically compress PNGs into the highly efficient WEBP format."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full">
        
        {/* Upload Area */}
        {!file && (
          <div className="bg-card p-4 sm:p-8 rounded-3xl border border-border shadow-lg">
             <ImageDropzone 
               onFileSelect={handleFileSelect}
               title="Upload Image to Compress"
               subtitle="Drop your massive JPG or PNG here to shrink it instantly."
             />
          </div>
        )}

        {/* Compression Interface */}
        {file && originalUrl && compressedUrl && compressedBlob && imageObj && (
          <div className="flex flex-col lg:flex-row gap-8 items-start animate-in zoom-in-95 duration-500">
            
            {/* Left Column: Settings Panel */}
            <div className="flex flex-col gap-6 w-full lg:max-w-sm rounded-3xl border border-border bg-card p-6 md:p-8 shadow-sm">
               
               <div className="flex justify-between items-center pb-4 border-b border-border">
                 <h2 className="text-xl font-black text-foreground flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20"/><path d="m4.93 10.93 14.14 14.14"/><path d="m2 22 20-20"/><path d="m13.07 4.93-14.14 14.14"/></svg>
                    Optimization
                 </h2>
                 <button onClick={() => { setFile(null); setImageObj(null); }} className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground hover:text-danger transition-colors bg-surface px-3 py-1.5 rounded-lg border border-border">
                    Clear Image
                 </button>
               </div>

               {/* Quality Slider */}
               <div className="flex flex-col gap-4 bg-surface p-5 rounded-2xl border border-border shadow-inner">
                 <div className="flex justify-between items-end">
                    <label className="text-sm font-black uppercase tracking-widest text-primary">Compression Level</label>
                    <span className="text-xl font-black text-primary">{quality}%</span>
                 </div>
                 <input 
                   type="range" min="1" max="100" value={quality} 
                   onChange={(e) => setQuality(Number(e.target.value))}
                   className="w-full accent-primary cursor-pointer"
                 />
                 <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                    <span>Small File</span>
                    <span>Best Quality</span>
                 </div>
               </div>

               {/* Resize Options */}
               <div className="flex flex-col gap-3">
                 <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Resize Dimensions</label>
                 <select value={resizeMode} onChange={(e) => setResizeMode(e.target.value as any)} className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-sm font-bold text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50 cursor-pointer">
                    <option value="none">Don't Resize (Keep Original)</option>
                    <option value="width">Limit Maximum Width</option>
                    <option value="percentage">Scale by Percentage</option>
                 </select>

                 {resizeMode === "width" && (
                    <div className="flex items-center gap-4 bg-surface p-4 rounded-xl border border-border animate-in fade-in">
                       <input type="number" value={resizeWidth} onChange={(e) => setResizeWidth(Number(e.target.value))} className="w-full bg-input border border-input-border rounded-lg px-3 py-2 text-sm font-bold" />
                       <span className="text-xs font-bold text-muted-foreground shrink-0">Pixels (px)</span>
                    </div>
                 )}

                 {resizeMode === "percentage" && (
                    <div className="flex items-center gap-4 bg-surface p-4 rounded-xl border border-border animate-in fade-in">
                       <input type="range" min="1" max="100" value={resizePercent} onChange={(e) => setResizePercent(Number(e.target.value))} className="w-full accent-primary" />
                       <span className="text-sm font-black text-primary shrink-0 w-12 text-right">{resizePercent}%</span>
                    </div>
                 )}
               </div>

               {/* Output Format */}
               <div className="flex flex-col gap-2">
                 <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Output Format</label>
                 <select value={outputFormat} onChange={(e) => setOutputFormat(e.target.value as any)} className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-sm font-bold text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50 cursor-pointer">
                    <option value="auto">Auto (Best Compression)</option>
                    <option value="image/jpeg">Force JPEG (No Transparency)</option>
                    <option value="image/webp">Force WebP (Modern)</option>
                 </select>
               </div>

               {/* Download */}
               <a 
                 href={compressedUrl}
                 download={`compressed_${file.name.replace(/\.[^/.]+$/, "")}.${getExt()}`}
                 className="mt-4 w-full px-6 py-5 bg-primary text-primary-foreground text-lg font-black uppercase tracking-widest rounded-2xl hover:bg-primary-hover active:scale-95 transition-all shadow-xl text-center flex items-center justify-center gap-2"
               >
                 <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                 Download Image
               </a>
            </div>

            {/* Right Column: Comparison Engine */}
            <div className="flex flex-col gap-6 flex-1 w-full">
              
              {/* Stat Cards */}
              <div className="grid grid-cols-2 gap-4">
                 <div className="flex flex-col p-5 rounded-2xl border border-border bg-card shadow-sm">
                    <div className="flex justify-between items-center mb-1">
                       <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Original File</span>
                       <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-surface border border-border text-foreground uppercase">{file.type.split("/")[1]}</span>
                    </div>
                    <span className="text-3xl font-black text-foreground">{formatSize(file.size)}</span>
                    <span className="text-xs font-bold text-muted-foreground mt-1">{imageObj.width} x {imageObj.height} px</span>
                 </div>

                 <div className={`flex flex-col p-5 rounded-2xl shadow-sm border ${Number(calculateSavings()) > 50 ? 'bg-success text-success-foreground border-success/20' : 'bg-primary text-primary-foreground border-primary/20'}`}>
                    <div className="flex justify-between items-center mb-1">
                       <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Compressed Result</span>
                       <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/20 uppercase">{getExt()}</span>
                    </div>
                    <span className="text-3xl font-black">{formatSize(compressedBlob.size)}</span>
                    <span className="text-xs font-bold opacity-80 mt-1 flex items-center justify-between">
                       {resizeMode === "width" || resizeMode === "percentage" ? "Resized" : "Original Dimensions"}
                       <span className="font-black">
                          {Number(calculateSavings()) > 0 ? `-${calculateSavings()}% Saved` : `+${Math.abs(Number(calculateSavings()))}% Larger`}
                        </span>
                    </span>
                 </div>
              </div>
              
              {/* Slider Area */}
              <div className="bg-card p-4 rounded-3xl border border-border shadow-lg">
                <div 
                  className="relative aspect-auto min-h-[300px] md:aspect-video w-full rounded-2xl border border-border overflow-hidden bg-checkerboard bg-input select-none touch-none cursor-crosshair"
                  onMouseMove={(e) => {
                    if (e.buttons !== 1) return; // Only track when mouse is pressed
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
                    setSliderPos((x / rect.width) * 100);
                  }}
                  onTouchMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = Math.max(0, Math.min(e.touches[0].clientX - rect.left, rect.width));
                    setSliderPos((x / rect.width) * 100);
                  }}
                >
                  {/* Bottom Layer: Compressed Image */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={compressedUrl} 
                    alt="Compressed" 
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none" 
                  />

                  {/* Top Layer: Original Image (clipped) */}
                  <div className="absolute inset-0">
                     {/* eslint-disable-next-line @next/next/no-img-element */}
                     <img 
                      src={originalUrl} 
                      alt="Original" 
                      className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                      style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                    />
                  </div>

                  {/* Badges */}
                  <div className="absolute top-4 left-4 bg-background/80 backdrop-blur text-foreground text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm pointer-events-none border border-border">
                    Original
                  </div>
                  <div className="absolute top-4 right-4 bg-primary text-primary-foreground text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm pointer-events-none">
                    Compressed
                  </div>

                  {/* Loading overlay */}
                  {isCompressing && (
                    <div className="absolute inset-0 bg-background/50 backdrop-blur-sm flex items-center justify-center z-20">
                      <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  )}

                  {/* Slider Handle */}
                  <div 
                    className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize z-10 shadow-[0_0_15px_rgba(0,0,0,0.5)] flex items-center justify-center"
                    style={{ left: `calc(${sliderPos}% - 2px)` }}
                  >
                    <div className="w-10 h-10 bg-white rounded-full shadow-xl flex items-center justify-center border-2 border-border/50 text-black">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="m9 18-6-6 6-6"/><path d="m15 6 6 6-6 6"/>
                      </svg>
                    </div>
                  </div>
                </div>
                
                <p className="text-center text-xs font-bold uppercase tracking-widest text-muted-foreground mt-4 animate-pulse">
                  Click and drag the line to compare
                </p>
              </div>

            </div>
          </div>
        )}

      </div>
    </ToolLayout>
  );
}
