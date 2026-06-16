"use client";

import { useState, useRef, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";
import ImageDropzone from "@/components/ImageDropzone";

export default function WebpConverterPage() {
  const [file, setFile] = useState<File | null>(null);
  const [imageObj, setImageObj] = useState<HTMLImageElement | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  
  const [convertedUrl, setConvertedUrl] = useState<string | null>(null);
  const [convertedBlob, setConvertedBlob] = useState<Blob | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  
  const [quality, setQuality] = useState(80);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleFileSelect = (selectedFile: File) => {
    if (!selectedFile.type.startsWith("image/")) {
      alert("Please upload an image file (JPG or PNG).");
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
  }, [imageObj, file, quality]);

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

    ctx.drawImage(imageObj, 0, 0);

    canvas.toBlob((blob) => {
       if (blob) {
          setConvertedBlob(blob);
          if (convertedUrl) URL.revokeObjectURL(convertedUrl);
          setConvertedUrl(URL.createObjectURL(blob));
       }
    }, "image/webp", quality / 100);
  };

  const handleDownload = () => {
     if (!convertedUrl || !file) return;
     setIsConverting(true);
     setTimeout(() => {
        const a = document.createElement("a");
        a.href = convertedUrl;
        a.download = file.name.replace(/\.[^/.]+$/, ".webp");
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

  const calculateSavings = () => {
     if (!file || !convertedBlob) return 0;
     const diff = file.size - convertedBlob.size;
     if (diff <= 0) return 0;
     return ((diff / file.size) * 100).toFixed(1);
  };

  return (
    <ToolLayout
      title="Advanced WEBP Converter"
      description="Modernize your website by converting PNG and JPG images to the next-gen Google WebP format. Features real-time size estimation and lossless-grade compression."
      slug="webp-converter"
      howToUse={[
        "Step 1: Drag and drop your JPG or PNG image into the upload box.",
        "Step 2: Adjust the WebP Quality slider to find your perfect balance between size and quality.",
        "Step 3: Review the live Estimated Size to see exactly how many Megabytes you are saving.",
        "Step 4: Check the Live Preview to ensure the image retains its visual fidelity.",
        "Step 5: Click Download to save the perfectly optimized WebP file."
      ]}
      features={[
        "Real-Time Size Estimation: Our engine calculates the exact final file size as you drag the quality slider.",
        "Lossy & Lossless Support: Drag the slider to 100% for near-lossless compression, or 80% for massive size savings.",
        "Alpha Transparency: Perfectly supports transparent backgrounds from your original PNG files.",
        "100% Client-Side Private: Your heavy images are processed locally on your hardware and never uploaded to a server.",
        "No Limits: Convert massive multi-megabyte images instantly directly on your device."
      ]}
      faqs={[
        {
          question: "What is WEBP?",
          answer: "WebP is a modern image format created by Google that provides superior lossless and lossy compression for images on the web. Using WebP allows developers to create smaller, richer images that make the web faster."
        },
        {
          question: "Will WEBP support transparent backgrounds?",
          answer: "Yes! Unlike JPG, the WebP format perfectly supports alpha-channel transparency, making it the ultimate replacement for both JPGs and PNGs."
        },
        {
          question: "Do all browsers support WEBP?",
          answer: "Currently, WebP is natively supported in over 97% of web browsers worldwide, including Chrome, Safari, Firefox, and Edge. It is the absolute standard for modern web development."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-5xl mx-auto w-full items-start">
        
        {!file && (
           <div className="w-full bg-card p-4 sm:p-8 rounded-3xl border border-border shadow-lg">
             <ImageDropzone 
               onFileSelect={handleFileSelect}
               accept="image/jpeg, image/jpg, image/png"
               title="Upload Image to Convert"
               subtitle="Drag and drop your heavy .jpg or .png file here."
             />
           </div>
        )}

        {file && originalUrl && convertedUrl && convertedBlob && (
          <div className="flex flex-col lg:flex-row gap-8 w-full animate-in zoom-in-95 duration-500">
            
            {/* Settings Panel */}
            <div className="flex flex-col gap-6 w-full lg:max-w-sm rounded-3xl border border-border bg-card p-6 md:p-8 shadow-sm h-fit">
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <h3 className="font-black text-xl text-foreground">WebP Engine</h3>
                <button 
                  onClick={() => { setFile(null); setOriginalUrl(null); setConvertedUrl(null); }}
                  className="text-[10px] font-bold text-muted-foreground hover:text-danger uppercase tracking-wider bg-surface px-3 py-1.5 rounded-md border border-border transition-colors"
                >
                  Clear Image
                </button>
              </div>

              <div className="flex flex-col gap-4 bg-surface p-5 rounded-2xl border border-border">
                 <div className="flex justify-between items-end">
                    <label className="text-xs font-bold uppercase tracking-wider text-foreground">WebP Quality</label>
                    <span className="text-xl font-black text-primary">{quality}%</span>
                 </div>
                 <input type="range" min="1" max="100" value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full accent-primary" />
                 <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                    <span>Max Savings</span>
                    <span>Lossless</span>
                 </div>
              </div>

              <div className="bg-success/10 border border-success/20 rounded-2xl p-5 flex flex-col items-center text-center">
                 <span className="text-[10px] font-bold uppercase tracking-widest text-success mb-1">Total Space Saved</span>
                 <span className="text-4xl font-black text-success">-{calculateSavings()}%</span>
                 <span className="text-xs font-bold text-success/80 mt-1">Smaller than original</span>
              </div>

              <button 
                onClick={handleDownload}
                disabled={isConverting}
                className="w-full mt-2 px-6 py-5 bg-primary text-primary-foreground text-lg font-black uppercase tracking-widest rounded-2xl hover:bg-primary-hover active:scale-95 transition-all shadow-xl disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isConverting ? (
                  <div className="w-6 h-6 border-4 border-primary-foreground border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>
                    </svg>
                    Download WEBP
                  </>
                )}
              </button>
            </div>

            {/* Preview Panel */}
            <div className="flex flex-col gap-6 flex-1 w-full">
               
               <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1 p-5 rounded-2xl bg-surface border border-border shadow-sm">
                     <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Original File</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-muted text-muted-foreground uppercase">{file.type.split("/")[1]}</span>
                     </div>
                     <span className="text-3xl font-black text-foreground">{formatSize(file.size)}</span>
                  </div>
                  <div className="flex flex-col gap-1 p-5 rounded-2xl bg-primary border-primary/20 shadow-md text-primary-foreground">
                     <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Converted File</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/20 uppercase">WEBP</span>
                     </div>
                     <span className="text-3xl font-black">{formatSize(convertedBlob.size)}</span>
                  </div>
               </div>

               <div className="flex flex-col rounded-3xl border border-border bg-card shadow-lg overflow-hidden">
                  <div className="bg-surface px-6 py-4 border-b border-border flex justify-between items-center">
                     <h3 className="font-black text-foreground">Live WebP Preview</h3>
                     <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground bg-input px-2 py-1 rounded">Next-Gen Format</span>
                  </div>
                  <div className="aspect-video w-full flex items-center justify-center bg-checkerboard p-4 relative">
                    {/* The actual converted WebP */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={convertedUrl} alt="Converted WebP Preview" className="max-w-full max-h-full object-contain shadow-2xl rounded" />
                  </div>
               </div>

            </div>
          </div>
        )}

      </div>
    </ToolLayout>
  );
}
