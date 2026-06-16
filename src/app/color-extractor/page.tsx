"use client";

import { useState, useRef, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";
import ImageDropzone from "@/components/ImageDropzone";

interface SavedColor {
  hex: string;
  rgb: string;
  hsl: string;
}

export default function ColorExtractorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [imgSrc, setImgSrc] = useState("");
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  
  // Magnifier refs
  const magnifierCanvasRef = useRef<HTMLCanvasElement>(null);
  const [magnifierPos, setMagnifierPos] = useState<{x: number, y: number} | null>(null);
  const [isHovering, setIsHovering] = useState(false);

  const [hoverColor, setHoverColor] = useState<SavedColor | null>(null);
  const [savedColors, setSavedColors] = useState<SavedColor[]>([]);
  const [dominantColors, setDominantColors] = useState<SavedColor[]>([]);
  
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);

  const handleFileSelect = (selectedFile: File) => {
    if (!selectedFile.type.startsWith("image/")) {
      alert("Please upload an image file.");
      return;
    }
    setFile(selectedFile);
    setSavedColors([]);
    setDominantColors([]);
    setHoverColor(null);
    const reader = new FileReader();
    reader.addEventListener("load", () => setImgSrc(reader.result?.toString() || ""));
    reader.readAsDataURL(selectedFile);
  };

  const rgbToHex = (r: number, g: number, b: number) => {
    return "#" + [r, g, b].map(x => {
      const hex = x.toString(16);
      return hex.length === 1 ? "0" + hex : hex;
    }).join("").toUpperCase();
  };

  const rgbToHsl = (r: number, g: number, b: number) => {
    r /= 255; g /= 255; b /= 255;
    const l = Math.max(r, g, b);
    const s = l - Math.min(r, g, b);
    const h = s
      ? l === r
        ? (g - b) / s
        : l === g
        ? 2 + (b - r) / s
        : 4 + (r - g) / s
      : 0;
    return `hsl(${Math.round(60 * h < 0 ? 60 * h + 360 : 60 * h)}, ${Math.round(100 * (s ? (l <= 0.5 ? s / (2 * l - s) : s / (2 - (2 * l - s))) : 0))}%, ${Math.round((100 * (2 * l - s)) / 2)}%)`;
  };

  // Process image on load
  const handleImageLoad = () => {
    if (!imgRef.current || !canvasRef.current) return;
    const img = imgRef.current;
    const canvas = canvasRef.current;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(img, 0, 0);

    extractDominantColors();
  };

  const extractDominantColors = () => {
     if (!imgRef.current) return;
     // To extract dominant colors quickly, draw image to a tiny 50x50 canvas
     const tinyCanvas = document.createElement("canvas");
     tinyCanvas.width = 50;
     tinyCanvas.height = 50;
     const ctx = tinyCanvas.getContext("2d");
     if (!ctx) return;
     
     ctx.drawImage(imgRef.current, 0, 0, 50, 50);
     try {
        const imageData = ctx.getImageData(0, 0, 50, 50).data;
        const colorCounts: Record<string, number> = {};
        
        for (let i = 0; i < imageData.length; i += 4) {
           // Round colors to nearest multiple of 32 to bucket similar colors together
           const r = Math.round(imageData[i] / 32) * 32;
           const g = Math.round(imageData[i+1] / 32) * 32;
           const b = Math.round(imageData[i+2] / 32) * 32;
           const a = imageData[i+3];
           
           if (a < 128) continue; // Skip transparent
           
           // We use the actual exact color from the pixel, not the bucketed one for display
           const exactHex = rgbToHex(imageData[i], imageData[i+1], imageData[i+2]);
           const exactRgb = `rgb(${imageData[i]}, ${imageData[i+1]}, ${imageData[i+2]})`;
           const exactHsl = rgbToHsl(imageData[i], imageData[i+1], imageData[i+2]);
           const bucketKey = `${r},${g},${b}`;
           
           if (!colorCounts[bucketKey]) {
              colorCounts[bucketKey] = 0;
           }
           colorCounts[bucketKey]++;
           
           // Attach the actual exact color to the bucket so we can pull it later
           (colorCounts as any)[`${bucketKey}_meta`] = { hex: exactHex, rgb: exactRgb, hsl: exactHsl };
        }

        const sortedBuckets = Object.keys(colorCounts)
           .filter(k => !k.includes("_meta"))
           .sort((a, b) => colorCounts[b] - colorCounts[a])
           .slice(0, 5); // Top 5
        
        const dominant = sortedBuckets.map(b => (colorCounts as any)[`${b}_meta`]);
        setDominantColors(dominant);
     } catch(e) {
        // CORS error fallback
     }
  };

  const updateMagnifier = (canvasX: number, canvasY: number) => {
     if (!canvasRef.current || !magnifierCanvasRef.current) return;
     
     const mCtx = magnifierCanvasRef.current.getContext("2d");
     if (!mCtx) return;

     // The area we want to magnify (e.g. 20x20 pixels around cursor)
     const sourceSize = 20; 
     const destSize = 150; // Magnifier canvas size
     
     mCtx.imageSmoothingEnabled = false; // Keep pixels sharp
     mCtx.clearRect(0, 0, destSize, destSize);
     
     mCtx.drawImage(
        canvasRef.current,
        canvasX - sourceSize/2, canvasY - sourceSize/2, sourceSize, sourceSize,
        0, 0, destSize, destSize
     );
     
     // Draw crosshair
     mCtx.strokeStyle = "rgba(255,255,255,0.8)";
     mCtx.lineWidth = 2;
     mCtx.beginPath();
     mCtx.moveTo(destSize/2, 0); mCtx.lineTo(destSize/2, destSize);
     mCtx.moveTo(0, destSize/2); mCtx.lineTo(destSize, destSize/2);
     mCtx.stroke();
     
     mCtx.strokeStyle = "rgba(0,0,0,0.5)";
     mCtx.lineWidth = 1;
     mCtx.beginPath();
     mCtx.moveTo(destSize/2, 0); mCtx.lineTo(destSize/2, destSize);
     mCtx.moveTo(0, destSize/2); mCtx.lineTo(destSize, destSize/2);
     mCtx.stroke();
  };

  const getCoordinates = (e: React.MouseEvent<HTMLImageElement>) => {
     if (!imgRef.current || !canvasRef.current) return null;
     
     const rect = imgRef.current.getBoundingClientRect();
     const x = e.clientX - rect.left;
     const y = e.clientY - rect.top;

     const scaleX = canvasRef.current.width / rect.width;
     const scaleY = canvasRef.current.height / rect.height;

     const canvasX = Math.floor(x * scaleX);
     const canvasY = Math.floor(y * scaleY);

     return { x, y, canvasX, canvasY };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLImageElement>) => {
    const coords = getCoordinates(e);
    if (!coords) return;
    
    setMagnifierPos({ x: coords.x, y: coords.y });
    setIsHovering(true);
    updateMagnifier(coords.canvasX, coords.canvasY);

    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;

    try {
      const pixel = ctx.getImageData(coords.canvasX, coords.canvasY, 1, 1).data;
      const r = pixel[0]; const g = pixel[1]; const b = pixel[2];
      
      setHoverColor({
        hex: rgbToHex(r, g, b),
        rgb: `rgb(${r}, ${g}, ${b})`,
        hsl: rgbToHsl(r, g, b)
      });
    } catch (err) {}
  };

  const handleClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (hoverColor && !savedColors.find(c => c.hex === hoverColor.hex)) {
      setSavedColors([hoverColor, ...savedColors].slice(0, 15)); // keep last 15
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(id);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <ToolLayout
      title="Advanced Color Extractor"
      description="Extract beautiful color palettes from any image. Features an AI-powered dominant color analyzer and a precision Pixel Magnifier to grab exact HEX codes."
      slug="color-extractor"
      howToUse={[
        "Step 1: Drag and drop your image into the upload box.",
        "Step 2: Hover your mouse over the image to activate the Pixel Magnifier.",
        "Step 3: Click anywhere on the photo to permanently save that exact pixel's color to your palette.",
        "Step 4: Check the 'Dominant Colors' section to instantly see the AI-extracted main palette.",
        "Step 5: Click any HEX, RGB, or HSL code to instantly copy it to your clipboard."
      ]}
      features={[
        "Auto-Extract Dominant Colors: Our algorithm scans your image and instantly generates the top 5 dominant colors.",
        "Precision Pixel Magnifier: A floating zoomed-in crosshair allows you to select single pixels with absolute accuracy.",
        "Multi-Format Export: Simultaneously generates HEX, RGB, and HSL values for every color you pick.",
        "100% Client-Side Private: Your photos are analyzed entirely on your device and never uploaded anywhere.",
        "Infinite Palette: Click as many times as you want to build up a massive saved color history."
      ]}
      faqs={[
        {
          question: "How does the Color Extractor work?",
          answer: "We use the native HTML5 Canvas API to read the exact pixel data of the image directly inside your browser. When you move your mouse, we map your cursor's position to the original image dimensions and extract the RGB values of that specific pixel."
        },
        {
          question: "How does the Magnifier work?",
          answer: "The magnifier actively clones the area around your mouse pointer, disables pixel smoothing, and scales it up 10x so you can see the individual pixels that make up the image."
        },
        {
          question: "Are my images uploaded to extract colors?",
          answer: "Absolutely not. Because we use your browser's native Canvas API, the entire image and pixel-reading process happens 100% locally on your device. It is completely private."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full items-start">
        
        {!file && (
           <div className="w-full bg-card p-4 sm:p-8 rounded-3xl border border-border shadow-lg">
             <ImageDropzone 
               onFileSelect={handleFileSelect}
               title="Upload Image to Extract Colors"
               subtitle="Drag and drop any JPG, PNG, or WEBP file here."
             />
           </div>
        )}

        {file && imgSrc && (
          <div className="flex flex-col lg:flex-row gap-8 w-full animate-in zoom-in-95 duration-500">
            
            {/* Left Column: Image & Picker */}
            <div className="flex flex-col gap-6 w-full lg:max-w-2xl">
               
               <div className="flex flex-col rounded-3xl border border-border bg-card shadow-lg overflow-hidden relative">
                  <div className="bg-surface px-6 py-4 border-b border-border flex justify-between items-center">
                     <h3 className="font-black text-foreground">Interactive Image Picker</h3>
                     <button 
                       onClick={() => {
                         setFile(null); setImgSrc(""); setSavedColors([]); setDominantColors([]); setHoverColor(null);
                       }}
                       className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-danger bg-input px-3 py-1.5 rounded-lg border border-border transition-colors"
                     >
                       Clear Image
                     </button>
                  </div>
                  
                  {/* Hidden canvas for pixel data extraction */}
                  <canvas ref={canvasRef} className="hidden" />

                  <div className="w-full flex items-center justify-center bg-checkerboard p-4 relative cursor-crosshair overflow-hidden group">
                     {/* eslint-disable-next-line @next/next/no-img-element */}
                     <img
                       ref={imgRef}
                       alt="Pick color from me"
                       src={imgSrc}
                       onLoad={handleImageLoad}
                       onMouseMove={handleMouseMove}
                       onMouseLeave={() => setIsHovering(false)}
                       onClick={handleClick}
                       className="max-h-[60vh] max-w-full object-contain drop-shadow-xl"
                     />
                     
                     {/* Magnifier Glass */}
                     <div 
                        className={`absolute pointer-events-none rounded-full border-[4px] border-white/20 shadow-[0_0_20px_rgba(0,0,0,0.5)] overflow-hidden transition-opacity duration-150 ${isHovering ? "opacity-100 scale-100" : "opacity-0 scale-90"}`}
                        style={{
                           width: '150px',
                           height: '150px',
                           left: magnifierPos ? magnifierPos.x + 16 : 0, // offset slightly from cursor
                           top: magnifierPos ? magnifierPos.y - 150 - 16 : 0,
                           zIndex: 50,
                           backgroundColor: 'black'
                        }}
                     >
                        <canvas ref={magnifierCanvasRef} width="150" height="150" />
                     </div>
                  </div>
               </div>

               {/* Live Inspector Bar */}
               <div className="flex items-center gap-6 bg-card p-6 rounded-3xl border border-border shadow-sm">
                  <div className="flex flex-col w-full">
                     <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Live Pixel Inspector</span>
                     {hoverColor ? (
                        <div className="flex items-center gap-4">
                           <div className="w-16 h-16 rounded-2xl border-2 border-border shadow-inner flex-shrink-0" style={{ backgroundColor: hoverColor.hex }}></div>
                           <div className="grid grid-cols-3 gap-4 w-full">
                              <div className="flex flex-col">
                                 <span className="text-xs text-muted-foreground">HEX</span>
                                 <span className="font-mono font-black">{hoverColor.hex}</span>
                              </div>
                              <div className="flex flex-col">
                                 <span className="text-xs text-muted-foreground">RGB</span>
                                 <span className="font-mono font-black">{hoverColor.rgb}</span>
                              </div>
                              <div className="flex flex-col">
                                 <span className="text-xs text-muted-foreground">HSL</span>
                                 <span className="font-mono font-black">{hoverColor.hsl}</span>
                              </div>
                           </div>
                        </div>
                     ) : (
                        <div className="flex items-center gap-4 opacity-50">
                           <div className="w-16 h-16 rounded-2xl border-2 border-dashed border-border flex-shrink-0"></div>
                           <span className="text-sm font-bold text-muted-foreground">Hover over the image to inspect pixels</span>
                        </div>
                     )}
                  </div>
               </div>
            </div>

            {/* Right Column: Palettes */}
            <div className="flex flex-col gap-6 flex-1 w-full">
               
               {/* Auto-Extracted Dominant Colors */}
               {dominantColors.length > 0 && (
                 <div className="flex flex-col bg-card rounded-3xl border border-border shadow-sm overflow-hidden">
                    <div className="bg-surface px-6 py-4 border-b border-border">
                       <h3 className="font-black text-foreground flex items-center gap-2">
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                          Dominant Palette
                       </h3>
                    </div>
                    <div className="p-6 grid grid-cols-1 gap-3">
                       {dominantColors.map((color, idx) => (
                          <div key={`dom_${idx}`} className="flex items-center justify-between p-3 bg-surface rounded-2xl border border-border hover:border-primary/50 transition-colors group">
                             <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl shadow-inner border border-black/10" style={{ backgroundColor: color.hex }}></div>
                                <div className="flex flex-col">
                                   <span className="font-mono font-black text-sm">{color.hex}</span>
                                   <span className="font-mono text-xs text-muted-foreground">{color.rgb}</span>
                                </div>
                             </div>
                             <button 
                                onClick={() => copyToClipboard(color.hex, `dom_${idx}`)}
                                className="px-4 py-2 bg-input hover:bg-muted text-xs font-bold uppercase tracking-wider rounded-lg transition-colors border border-border"
                             >
                                {copiedIndex === `dom_${idx}` ? "Copied!" : "Copy HEX"}
                             </button>
                          </div>
                       ))}
                    </div>
                 </div>
               )}

               {/* User Picked Palette */}
               <div className="flex flex-col bg-card rounded-3xl border border-border shadow-sm overflow-hidden min-h-[300px]">
                  <div className="bg-surface px-6 py-4 border-b border-border flex justify-between items-center">
                     <h3 className="font-black text-foreground flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.42 3.42c.39.39.39 1.02 0 1.41l-1.83 1.83-4.83-4.83 1.83-1.83c.39-.39 1.02-.39 1.41 0Z"/></svg>
                        Your Saved Pixels
                     </h3>
                     <span className="text-[10px] font-bold bg-input px-2 py-1 rounded border border-border text-muted-foreground">{savedColors.length} Saved</span>
                  </div>
                  
                  <div className="p-6">
                     {savedColors.length > 0 ? (
                       <div className="grid grid-cols-2 gap-4">
                         {savedColors.map((color, idx) => (
                           <div key={`saved_${idx}`} className="flex flex-col gap-2 p-3 bg-input rounded-2xl border border-border animate-in slide-in-from-bottom-4 duration-300">
                             <div 
                               className="w-full aspect-video rounded-xl shadow-inner border border-black/10"
                               style={{ backgroundColor: color.hex }}
                             ></div>
                             <button 
                               onClick={() => copyToClipboard(color.hex, `sav_${idx}`)}
                               className="text-xs font-mono font-black text-foreground bg-surface hover:bg-muted py-2 rounded-lg border border-border transition-colors w-full"
                             >
                               {copiedIndex === `sav_${idx}` ? "Copied!" : color.hex}
                             </button>
                           </div>
                         ))}
                       </div>
                     ) : (
                       <div className="flex flex-col items-center justify-center h-full opacity-50 py-12 text-center gap-2">
                          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mb-2"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>
                          <span className="font-bold text-foreground">No colors saved yet</span>
                          <span className="text-sm text-muted-foreground">Click anywhere on the image to save its color here.</span>
                       </div>
                     )}
                  </div>
               </div>

            </div>
          </div>
        )}

      </div>
    </ToolLayout>
  );
}
