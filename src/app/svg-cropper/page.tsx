"use client";

import { useState, useRef, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";
import ImageDropzone from "@/components/ImageDropzone";
import ReactCrop, { type Crop, type PixelCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

export default function SvgCropperPage() {
  const [file, setFile] = useState<File | null>(null);
  const [imgSrc, setImgSrc] = useState("");
  const imgRef = useRef<HTMLImageElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [aspect, setAspect] = useState<number | undefined>(undefined);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [originalSvgText, setOriginalSvgText] = useState("");

  const handleFileSelect = (selectedFile: File) => {
    if (selectedFile.type !== "image/svg+xml" && !selectedFile.name.endsWith(".svg")) {
      alert("Please upload an SVG file.");
      return;
    }
    setFile(selectedFile);
    setCrop(undefined); 
    setCompletedCrop(undefined);
    
    // Read as Data URL for the image tag
    const urlReader = new FileReader();
    urlReader.addEventListener("load", () => setImgSrc(urlReader.result?.toString() || ""));
    urlReader.readAsDataURL(selectedFile);

    // Read as Text for SVg extraction if needed later
    const textReader = new FileReader();
    textReader.addEventListener("load", () => setOriginalSvgText(textReader.result?.toString() || ""));
    textReader.readAsText(selectedFile);
  };

  // Generate a live preview thumbnail
  useEffect(() => {
    if (!completedCrop || !previewCanvasRef.current || !imgRef.current) return;

    const image = imgRef.current;
    const canvas = previewCanvasRef.current;
    const crop = completedCrop;

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const pixelRatio = window.devicePixelRatio;

    canvas.width = crop.width * pixelRatio * scaleX;
    canvas.height = crop.height * pixelRatio * scaleY;

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.imageSmoothingQuality = "high";

    ctx.drawImage(
      image,
      crop.x * scaleX,
      crop.y * scaleY,
      crop.width * scaleX,
      crop.height * scaleY,
      0,
      0,
      crop.width * scaleX,
      crop.height * scaleY
    );
  }, [completedCrop]);

  const toggleAspect = (newAspect: number | undefined) => {
    setAspect(newAspect);
    if (newAspect && imgRef.current) {
      // Create a default centered crop box based on new aspect
      const { width, height } = imgRef.current;
      let newWidth = width * 0.8;
      let newHeight = newWidth / newAspect;

      if (newHeight > height * 0.8) {
         newHeight = height * 0.8;
         newWidth = newHeight * newAspect;
      }

      setCrop({
         unit: "px",
         width: newWidth,
         height: newHeight,
         x: (width - newWidth) / 2,
         y: (height - newHeight) / 2
      });
    } else {
       setCrop(undefined);
    }
  };

  const handleDownload = async () => {
    if (!completedCrop || !imgRef.current || !file) return;
    setIsProcessing(true);

    setTimeout(() => {
       const image = imgRef.current!;
       
       const scaleX = image.naturalWidth / image.width;
       const scaleY = image.naturalHeight / image.height;

       const cropX = completedCrop.x * scaleX;
       const cropY = completedCrop.y * scaleY;
       const cropWidth = completedCrop.width * scaleX;
       const cropHeight = completedCrop.height * scaleY;

       // Create an SVG wrapper that crops the original SVG using viewBox
       // We embed the original SVG text inside
       const svgWrapper = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${cropX} ${cropY} ${cropWidth} ${cropHeight}" width="${cropWidth}" height="${cropHeight}">
  ${originalSvgText.replace(/<\?xml.*?\?>/gi, '').replace(/<!DOCTYPE.*?>/gi, '')}
</svg>`;

       const blob = new Blob([svgWrapper], { type: "image/svg+xml" });
       const previewUrl = window.URL.createObjectURL(blob);
       const anchor = document.createElement("a");
       anchor.download = `cropped_${file.name}`;
       anchor.href = previewUrl;
       anchor.click();
       window.URL.revokeObjectURL(previewUrl);
       setIsProcessing(false);
    }, 100);
  };

  return (
    <ToolLayout
      title="Advanced SVG Cropper"
      description="Precision crop your SVG files online. Lock aspect ratios, preview your cuts in real-time, and download lossless SVG results."
      slug="svg-cropper"
      howToUse={[
        "Step 1: Drag and drop your SVG file into the upload box.",
        "Step 2: Choose an Aspect Ratio preset or use 'Freeform'.",
        "Step 3: Click and drag your mouse over the image to create a crop selection box.",
        "Step 4: Check the Live Preview window to ensure your crop is perfect.",
        "Step 5: Click Download to instantly save your cropped SVG."
      ]}
      features={[
        "Vector Cropping: Retains true vector format (SVG) without rasterizing to PNG/JPG.",
        "Real-Time Preview Box: See exactly what the final cropped SVG will look like as you drag the handles.",
        "Lossless Quality: Retains the absolute highest quality of your original vector.",
        "100% Client-Side Private: Your files are never uploaded to an external server.",
        "Touch Support: Fully interactive on mobile devices so you can crop with your fingers."
      ]}
      faqs={[
        {
          question: "Will cropping convert my SVG to an image?",
          answer: "No, our SVG cropper updates the viewport of your vector graphic, keeping it 100% vector based and scalable."
        },
        {
          question: "Can I crop an SVG on my phone?",
          answer: "Yes! Our cropper fully supports touch screens. Just tap and drag your finger across the image to create and adjust your crop box."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full">
          <div className="flex flex-col lg:flex-row gap-8 w-full animate-in zoom-in-95 duration-500">
            
            {/* Left Column: Settings & Preview */}
            <div className="flex flex-col gap-6 w-full lg:max-w-sm rounded-3xl border border-border bg-card p-6 md:p-8 shadow-sm h-fit">
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <h3 className="font-black text-xl text-foreground flex items-center gap-2">
                   <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500"><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/><path d="m9 9 10 10"/><path d="m19 9-10 10"/></svg>
                   Crop Settings
                </h3>
                {file && (
                  <button 
                    onClick={() => { setFile(null); setImgSrc(""); setCrop(undefined); setCompletedCrop(undefined); setOriginalSvgText(""); }}
                    className="text-[10px] font-bold text-muted-foreground hover:text-danger uppercase tracking-wider bg-surface px-3 py-1.5 rounded-md border border-border transition-colors"
                  >
                    Clear Image
                  </button>
                )}
              </div>

              {/* Presets */}
              <div className="flex flex-col gap-3">
                 <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Aspect Ratios</label>
                 <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => toggleAspect(undefined)} className={`py-3 text-xs font-bold rounded-xl border transition-all ${aspect === undefined ? "bg-emerald-500 text-white border-emerald-500 shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
                       Freeform
                    </button>
                    <button onClick={() => toggleAspect(1)} className={`py-3 text-xs font-bold rounded-xl border transition-all ${aspect === 1 ? "bg-emerald-500 text-white border-emerald-500 shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
                       1:1 Square
                    </button>
                    <button onClick={() => toggleAspect(16 / 9)} className={`py-3 text-xs font-bold rounded-xl border transition-all ${aspect === 16 / 9 ? "bg-emerald-500 text-white border-emerald-500 shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
                       16:9 Landscape
                    </button>
                    <button onClick={() => toggleAspect(9 / 16)} className={`py-3 text-xs font-bold rounded-xl border transition-all ${aspect === 9 / 16 ? "bg-emerald-500 text-white border-emerald-500 shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
                       9:16 Portrait
                    </button>
                    <button onClick={() => toggleAspect(4 / 3)} className={`py-3 text-xs font-bold rounded-xl border transition-all ${aspect === 4 / 3 ? "bg-emerald-500 text-white border-emerald-500 shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
                       4:3 Standard
                    </button>
                    <button onClick={() => toggleAspect(3 / 4)} className={`py-3 text-xs font-bold rounded-xl border transition-all ${aspect === 3 / 4 ? "bg-emerald-500 text-white border-emerald-500 shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
                       3:4 Portrait
                    </button>
                 </div>
              </div>

              {/* Live Preview */}
              <div className="flex flex-col gap-2 mt-4">
                 <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Live Preview</label>
                 <div className="w-full bg-checkerboard rounded-2xl border border-border shadow-inner p-4 min-h-[150px] flex items-center justify-center overflow-hidden">
                    {completedCrop ? (
                       <canvas
                          ref={previewCanvasRef}
                          style={{
                            maxWidth: "100%",
                            maxHeight: "200px",
                            objectFit: "contain",
                            border: "1px solid rgba(0,0,0,0.1)",
                            borderRadius: "8px",
                            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
                          }}
                        />
                    ) : (
                       <span className="text-xs font-bold text-muted-foreground">{!file ? "Upload an SVG first" : "Select an area to preview"}</span>
                    )}
                 </div>
              </div>

              <button 
                onClick={handleDownload}
                disabled={!completedCrop?.width || !completedCrop?.height || isProcessing}
                className="w-full mt-4 px-6 py-5 bg-emerald-500 text-white text-lg font-black uppercase tracking-widest rounded-2xl hover:bg-emerald-600 active:scale-95 transition-all shadow-xl disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>
                    </svg>
                    Download SVG Crop
                  </>
                )}
              </button>
            </div>

            {/* Main Editor Panel */}
            <div className="flex flex-col flex-1 w-full rounded-3xl border border-border bg-card shadow-lg overflow-hidden">
               <div className="bg-surface px-6 py-4 border-b border-border flex justify-between items-center">
                  <h3 className="font-black text-foreground">Workspace</h3>
                  {file && <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground bg-input px-2 py-1 rounded">Drag over image</span>}
               </div>
               
               <div className="w-full h-full min-h-[500px] flex items-center justify-center bg-input p-4 sm:p-8 relative">
                 {!(file && imgSrc) ? (
                   <ImageDropzone 
                     onFileSelect={handleFileSelect}
                     accept=".svg, image/svg+xml"
                     title="Upload SVG to Crop"
                     subtitle="Drag and drop any SVG file here."
                   />
                 ) : (
                   <ReactCrop
                     crop={crop}
                     onChange={(_, percentCrop) => setCrop(percentCrop)}
                     onComplete={(c) => setCompletedCrop(c)}
                     aspect={aspect}
                     className="max-h-[70vh] max-w-full shadow-2xl rounded-sm"
                   >
                     {/* eslint-disable-next-line @next/next/no-img-element */}
                     <img
                       ref={imgRef}
                       alt="Crop me"
                       src={imgSrc}
                       className="max-h-[70vh] max-w-full object-contain"
                     />
                   </ReactCrop>
                 )}
               </div>
            </div>

          </div>
      </div>
    </ToolLayout>
  );
}
