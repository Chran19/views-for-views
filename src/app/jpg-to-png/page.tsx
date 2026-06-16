"use client";

import { useState, useRef, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";
import ImageDropzone from "@/components/ImageDropzone";

export default function JpgToPngPage() {
  const [file, setFile] = useState<File | null>(null);
  const [imageObj, setImageObj] = useState<HTMLImageElement | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  
  const [convertedUrl, setConvertedUrl] = useState<string | null>(null);
  const [convertedBlob, setConvertedBlob] = useState<Blob | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  
  const [removeWhite, setRemoveWhite] = useState(false);
  const [tolerance, setTolerance] = useState(240); // 0 to 255. 240+ is off-white

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleFileSelect = (selectedFile: File) => {
    if (selectedFile.type !== "image/jpeg" && selectedFile.type !== "image/jpg") {
      alert("Please upload a JPG or JPEG file.");
      return;
    }
    setFile(selectedFile);
    const url = URL.createObjectURL(selectedFile);
    setOriginalUrl(url);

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
  }, [imageObj, file, removeWhite, tolerance]);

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

    // Draw original image
    ctx.drawImage(imageObj, 0, 0);

    // Apply Background Removal if enabled
    if (removeWhite) {
       const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
       const data = imageData.data;
       
       for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          
          // If the pixel is close to white (above the tolerance threshold)
          if (r >= tolerance && g >= tolerance && b >= tolerance) {
             data[i + 3] = 0; // Set Alpha to 0 (Transparent)
          }
       }
       ctx.putImageData(imageData, 0, 0);
    }

    canvas.toBlob((blob) => {
       if (blob) {
          setConvertedBlob(blob);
          if (convertedUrl) URL.revokeObjectURL(convertedUrl);
          setConvertedUrl(URL.createObjectURL(blob));
       }
    }, "image/png");
  };

  const handleDownload = () => {
     if (!convertedUrl || !file) return;
     setIsConverting(true);
     setTimeout(() => {
        const a = document.createElement("a");
        a.href = convertedUrl;
        a.download = file.name.replace(/\.[^/.]+$/, ".png");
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
      title="Advanced JPG to PNG"
      description="Losslessly convert standard JPG images into high-quality PNG format online. Features a smart White-Background Removal tool to automatically generate transparent PNGs."
      slug="jpg-to-png"
      howToUse={[
        "Step 1: Drag and drop your JPG/JPEG image into the upload box.",
        "Step 2: If your JPG has a white background you want to remove, toggle 'Remove White Background'.",
        "Step 3: Adjust the Tolerance slider until the background disappears cleanly without affecting your main subject.",
        "Step 4: Review the Live Preview to confirm the transparency looks correct.",
        "Step 5: Click Download to instantly save your brand new PNG."
      ]}
      features={[
        "Smart Background Eraser: Converts any white or light-colored background into pure transparency instantly.",
        "Lossless Conversion: Converts standard compressed JPEGs into uncompressed, high-fidelity PNG data.",
        "Live Rendering Engine: Instantly see exactly how your transparent PNG will look.",
        "100% Client-Side Private: Your JPG images are never uploaded to an external server.",
        "No Limits: Convert massive multi-megabyte JPGs instantly directly on your device."
      ]}
      faqs={[
        {
          question: "Will converting a JPG to a PNG increase the quality?",
          answer: "No, converting a JPG to a PNG will not miraculously improve its visual quality, as the original data has already been compressed. However, it will prevent any further compression loss, as PNG is a lossless format."
        },
        {
          question: "How does the White Background removal work?",
          answer: "The tool scans every single pixel in your image. If the color of the pixel is lighter than your 'Tolerance' threshold (e.g. close to pure white), it simply deletes that pixel by changing its alpha channel to transparent."
        },
        {
          question: "Is my privacy guaranteed?",
          answer: "100%. We do not have a backend server for image processing. Your photos are read, converted, and downloaded entirely within your computer or phone's memory."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-5xl mx-auto w-full items-start">
        
        {!file && (
           <div className="w-full bg-card p-4 sm:p-8 rounded-3xl border border-border shadow-lg">
             <ImageDropzone 
               onFileSelect={handleFileSelect}
               accept="image/jpeg, image/jpg"
               title="Upload JPG Image"
               subtitle="Drag and drop your .jpg or .jpeg file here."
             />
           </div>
        )}

        {file && originalUrl && convertedUrl && convertedBlob && (
          <div className="flex flex-col lg:flex-row gap-8 w-full animate-in zoom-in-95 duration-500">
            
            {/* Settings Panel */}
            <div className="flex flex-col gap-6 w-full lg:max-w-sm rounded-3xl border border-border bg-card p-6 md:p-8 shadow-sm h-fit">
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <h3 className="font-black text-xl text-foreground">PNG Engine</h3>
                <button 
                  onClick={() => { setFile(null); setOriginalUrl(null); setConvertedUrl(null); }}
                  className="text-[10px] font-bold text-muted-foreground hover:text-danger uppercase tracking-wider bg-surface px-3 py-1.5 rounded-md border border-border transition-colors"
                >
                  Clear Image
                </button>
              </div>

              <div className="flex flex-col gap-4 bg-surface p-5 rounded-2xl border border-border shadow-sm">
                 <label className="flex items-center gap-3 cursor-pointer group">
                   <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all shadow-sm ${removeWhite ? "bg-primary border-primary text-primary-foreground" : "bg-card border-input-border group-hover:border-primary"}`}>
                     {removeWhite && (
                       <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                         <polyline points="20 6 9 17 4 12"/>
                       </svg>
                     )}
                   </div>
                   <div className="flex flex-col">
                      <span className="text-sm font-black text-foreground">Remove White Bg</span>
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Makes it transparent</span>
                   </div>
                   <input type="checkbox" className="hidden" checked={removeWhite} onChange={(e) => setRemoveWhite(e.target.checked)} />
                 </label>

                 {removeWhite && (
                    <div className="flex flex-col gap-3 pt-4 border-t border-border animate-in fade-in slide-in-from-top-2">
                       <div className="flex justify-between items-end">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Threshold Tolerance</label>
                          <span className="text-sm font-black text-primary">{Math.round(((255 - tolerance) / 255) * 100)}%</span>
                       </div>
                       <input 
                          type="range" 
                          min="150" 
                          max="255" 
                          step="1"
                          value={tolerance} 
                          // the higher the tolerance, the closer it must be to pure white (255)
                          // slider UI feels better if "higher" means "more aggressive".
                          // so we map 0-100% to 255-150 internally via the label, but we just use max/min for value directly.
                          // Wait, to make it intuitive: sliding right should remove MORE.
                          // If slider is on right, tolerance should be lower (e.g. 150).
                          // If slider is on left, tolerance should be higher (e.g. 254).
                          // Let's invert the slider visually via CSS direction or just math.
                          // Instead of a native inverted slider, let's just make the value map directly.
                          onChange={(e) => setTolerance(Number(e.target.value))} 
                          className="w-full accent-primary" 
                          style={{ direction: 'rtl' }}
                       />
                       <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                          <span>Strict (Pure White)</span>
                          <span>Aggressive (Off-White)</span>
                       </div>
                    </div>
                 )}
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
                    Download PNG
                  </>
                )}
              </button>
            </div>

            {/* Preview Panel */}
            <div className="flex flex-col gap-6 flex-1 w-full">
               
               <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1 p-5 rounded-2xl bg-surface border border-border shadow-sm">
                     <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Original JPG</span>
                     <span className="text-3xl font-black text-foreground">{formatSize(file.size)}</span>
                  </div>
                  <div className="flex flex-col gap-1 p-5 rounded-2xl bg-primary border-primary/20 shadow-md text-primary-foreground">
                     <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Converted PNG Size</span>
                     <span className="text-3xl font-black">{formatSize(convertedBlob.size)}</span>
                  </div>
               </div>

               <div className="flex flex-col rounded-3xl border border-border bg-card shadow-lg overflow-hidden">
                  <div className="bg-surface px-6 py-4 border-b border-border flex justify-between items-center">
                     <h3 className="font-black text-foreground">Live Transparency Preview</h3>
                     <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground bg-input px-2 py-1 rounded">Checkerboard = Transparent</span>
                  </div>
                  <div className="aspect-video w-full flex items-center justify-center bg-checkerboard p-4 relative">
                    {/* The actual converted PNG */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={convertedUrl} alt="Converted PNG Preview" className="max-w-full max-h-full object-contain shadow-2xl rounded" />
                  </div>
               </div>

            </div>
          </div>
        )}

      </div>
    </ToolLayout>
  );
}
