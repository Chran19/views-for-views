"use client";

import { useState, useRef, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";
import ImageDropzone from "@/components/ImageDropzone";

export default function PngToJpgPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageObj, setImageObj] = useState<HTMLImageElement | null>(null);
  
  const [convertedUrl, setConvertedUrl] = useState<string | null>(null);
  const [convertedBlob, setConvertedBlob] = useState<Blob | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  
  const [bgColor, setBgColor] = useState("#FFFFFF");
  const [quality, setQuality] = useState(90);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleFileSelect = (selectedFile: File) => {
    if (selectedFile.type !== "image/png") {
      alert("Please upload a PNG file.");
      return;
    }
    setFile(selectedFile);
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);

    const img = new Image();
    img.onload = () => {
       setImageObj(img);
    };
    img.src = url;
  };

  useEffect(() => {
     if (imageObj && file) {
        generatePreview();
     }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageObj, file, bgColor, quality]);

  const generatePreview = () => {
    if (!imageObj) return;
    
    let canvas = canvasRef.current;
    if (!canvas) {
       canvas = document.createElement("canvas");
       canvasRef.current = canvas;
    }
    
    canvas.width = imageObj.width;
    canvas.height = imageObj.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(imageObj, 0, 0);

    canvas.toBlob((blob) => {
       if (blob) {
          setConvertedBlob(blob);
          if (convertedUrl) URL.revokeObjectURL(convertedUrl);
          setConvertedUrl(URL.createObjectURL(blob));
       }
    }, "image/jpeg", quality / 100);
  };

  const handleDownload = () => {
     if (!convertedUrl || !file) return;
     setIsConverting(true);
     setTimeout(() => {
        const a = document.createElement("a");
        a.href = convertedUrl;
        a.download = file.name.replace(/\.[^/.]+$/, ".jpg");
        a.click();
        setIsConverting(false);
     }, 300);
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
      title="Advanced PNG to JPG"
      description="Convert transparent PNG images to solid JPG format directly in your browser. Features custom background colors, quality controls, and live previews."
      slug="png-to-jpg"
      howToUse={[
        "Step 1: Drag and drop your transparent PNG image into the upload box.",
        "Step 2: Since JPGs don't support transparency, pick a background color to fill the invisible areas (White is default).",
        "Step 3: Adjust the Quality slider to balance file size against visual clarity.",
        "Step 4: Review the Live Preview and the estimated file size.",
        "Step 5: Click Download to instantly save your new JPG."
      ]}
      features={[
        "Custom Fill Color: Don't settle for just white backgrounds—pick any solid hex color to replace transparency.",
        "Live Rendering Engine: Instantly see exactly how your transparent PNG will look as a solid JPG.",
        "Quality Compression: Tweak the JPG compression level to hit the exact file size you need.",
        "100% Client-Side Private: Your PNG images are never uploaded to an external server.",
        "No Limits: Convert massive multi-megabyte PNGs instantly directly on your device."
      ]}
      faqs={[
        {
          question: "Why does my converted JPG need a background color?",
          answer: "The JPG format fundamentally does not support transparency (alpha channels) like PNG does. When converting a transparent PNG to a JPG, the transparent areas must be filled with a solid color to prevent them from rendering as black glitches."
        },
        {
          question: "Is there a limit to how many images I can convert?",
          answer: "No! Since all processing happens locally inside your browser using HTML5 Canvas, there are absolutely no limits on the number of conversions."
        },
        {
          question: "Can I convert other formats like WEBP?",
          answer: "Yes, you can check out our WEBP Converter tool from the Image Tools section to convert your PNGs or JPGs into the modern WEBP format."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-5xl mx-auto w-full items-start">
        
        {!file && (
           <div className="w-full bg-card p-4 sm:p-8 rounded-3xl border border-border shadow-lg">
             <ImageDropzone 
               onFileSelect={handleFileSelect}
               accept="image/png"
               title="Upload Transparent PNG"
               subtitle="Drag and drop your .png file here."
             />
           </div>
        )}

        {file && previewUrl && convertedUrl && convertedBlob && (
          <div className="flex flex-col lg:flex-row gap-8 w-full animate-in zoom-in-95 duration-500">
            
            {/* Settings Panel */}
            <div className="flex flex-col gap-6 w-full lg:max-w-sm rounded-3xl border border-border bg-card p-6 md:p-8 shadow-sm h-fit">
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <h3 className="font-black text-xl text-foreground">JPG Settings</h3>
                <button 
                  onClick={() => { setFile(null); setPreviewUrl(null); setConvertedUrl(null); }}
                  className="text-[10px] font-bold text-muted-foreground hover:text-danger uppercase tracking-wider bg-surface px-3 py-1.5 rounded-md border border-border transition-colors"
                >
                  Clear Image
                </button>
              </div>

              <div className="flex flex-col gap-2">
                 <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Fill Transparent Background</label>
                 <div className="flex items-center gap-4 bg-surface p-4 rounded-xl border border-border">
                    <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-12 h-12 rounded cursor-pointer border-none bg-transparent p-0" />
                    <div className="flex flex-col">
                       <span className="text-sm font-bold text-foreground">Background Color</span>
                       <span className="text-xs font-mono text-muted-foreground">{bgColor.toUpperCase()}</span>
                    </div>
                 </div>
              </div>

              <div className="flex flex-col gap-4 bg-surface p-5 rounded-2xl border border-border">
                 <div className="flex justify-between items-end">
                    <label className="text-xs font-bold uppercase tracking-wider text-foreground">JPG Quality</label>
                    <span className="text-xl font-black text-primary">{quality}%</span>
                 </div>
                 <input type="range" min="1" max="100" value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full accent-primary" />
                 <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                    <span>Small File</span>
                    <span>Best Quality</span>
                 </div>
              </div>

              <button 
                onClick={handleDownload}
                disabled={isConverting}
                className="w-full mt-4 px-6 py-5 bg-primary text-primary-foreground text-lg font-black uppercase tracking-widest rounded-2xl hover:bg-primary-hover active:scale-95 transition-all shadow-xl disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isConverting ? (
                  <div className="w-6 h-6 border-4 border-primary-foreground border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>
                    </svg>
                    Download JPG
                  </>
                )}
              </button>
            </div>

            {/* Preview Panel */}
            <div className="flex flex-col gap-6 flex-1 w-full">
               
               <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1 p-5 rounded-2xl bg-surface border border-border shadow-sm">
                     <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Original PNG</span>
                     <span className="text-3xl font-black text-foreground">{formatSize(file.size)}</span>
                  </div>
                  <div className="flex flex-col gap-1 p-5 rounded-2xl bg-primary border-primary/20 shadow-md text-primary-foreground">
                     <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Converted JPG Size</span>
                     <span className="text-3xl font-black">{formatSize(convertedBlob.size)}</span>
                  </div>
               </div>

               <div className="flex flex-col rounded-3xl border border-border bg-card shadow-lg overflow-hidden">
                  <div className="bg-surface px-6 py-4 border-b border-border flex justify-between items-center">
                     <h3 className="font-black text-foreground">Live JPG Preview</h3>
                     <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground bg-input px-2 py-1 rounded">Solid Background</span>
                  </div>
                  <div className="aspect-video w-full flex items-center justify-center bg-checkerboard p-4 relative">
                    {/* The actual converted JPG */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={convertedUrl} alt="Converted JPG Preview" className="max-w-full max-h-full object-contain shadow-2xl rounded" />
                  </div>
               </div>

            </div>
          </div>
        )}

      </div>
    </ToolLayout>
  );
}
