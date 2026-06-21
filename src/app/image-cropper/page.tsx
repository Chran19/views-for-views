"use client";

import { useState, useRef, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";
import ImageDropzone from "@/components/ImageDropzone";
import ReactCrop, { type Crop, type PixelCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

export default function ImageCropperPage() {
  const [file, setFile] = useState<File | null>(null);
  const [imgSrc, setImgSrc] = useState("");
  const imgRef = useRef<HTMLImageElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [aspect, setAspect] = useState<number | undefined>(undefined);
  
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileSelect = (selectedFile: File) => {
    if (!selectedFile.type.startsWith("image/")) {
      alert("Please upload an image file.");
      return;
    }
    setFile(selectedFile);
    setCrop(undefined); 
    setCompletedCrop(undefined);
    const reader = new FileReader();
    reader.addEventListener("load", () => setImgSrc(reader.result?.toString() || ""));
    reader.readAsDataURL(selectedFile);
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
       const canvas = document.createElement("canvas");
       const ctx = canvas.getContext("2d");

       if (!ctx) {
          setIsProcessing(false);
          return;
       }

       const scaleX = image.naturalWidth / image.width;
       const scaleY = image.naturalHeight / image.height;

       canvas.width = Math.floor(completedCrop.width * scaleX);
       canvas.height = Math.floor(completedCrop.height * scaleY);

       ctx.imageSmoothingQuality = "high";

       const cropX = completedCrop.x * scaleX;
       const cropY = completedCrop.y * scaleY;
       const cropWidth = completedCrop.width * scaleX;
       const cropHeight = completedCrop.height * scaleY;

       ctx.drawImage(
         image,
         cropX,
         cropY,
         cropWidth,
         cropHeight,
         0,
         0,
         canvas.width,
         canvas.height
       );

       canvas.toBlob((blob) => {
         if (!blob) {
            setIsProcessing(false);
            return;
         }
         const previewUrl = window.URL.createObjectURL(blob);
         const anchor = document.createElement("a");
         anchor.download = `cropped_${file.name}`;
         anchor.href = previewUrl;
         anchor.click();
         window.URL.revokeObjectURL(previewUrl);
         setIsProcessing(false);
       }, file.type, 0.95);
    }, 100);
  };

  return (
    <ToolLayout
      title="Advanced Image Cropper"
      description="Precision crop your images online. Lock aspect ratios for social media, preview your cuts in real-time, and download lossless results."
      slug="image-cropper"
      howToUse={[
        "Step 1: Drag and drop your image into the upload box.",
        "Step 2: Choose an Aspect Ratio preset (e.g. 1:1 Square) or use 'Freeform'.",
        "Step 3: Click and drag your mouse over the image to create a crop selection box.",
        "Step 4: Check the Live Preview window to ensure your crop is perfect.",
        "Step 5: Click Download to instantly save your cropped image."
      ]}
      features={[
        "Aspect Ratio Presets: Instantly lock your crop to perfectly fit Instagram Squares, YouTube 16:9, or TikTok 9:16.",
        "Real-Time Preview Box: See exactly what the final cropped image will look like as you drag the handles.",
        "Lossless Quality: Retains the absolute highest quality of your original image using high-DPI canvas rendering.",
        "100% Client-Side Private: Your photos are never uploaded to an external server.",
        "Touch Support: Fully interactive on mobile devices so you can crop with your fingers."
      ]}
      faqs={[
        {
          question: "Will cropping reduce the quality of my image?",
          answer: "No, cropping simply cuts out the pixels outside of your selection. The pixels inside your selection remain exactly the same quality as your original image."
        },
        {
          question: "Can I crop an image on my phone?",
          answer: "Yes! Our image cropper fully supports touch screens. Just tap and drag your finger across the image to create and adjust your crop box."
        },
        {
          question: "What image formats are supported?",
          answer: "We support standard web formats including JPG/JPEG, PNG, and WEBP. Your downloaded image will retain its original format."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full">
          <div className="flex flex-col lg:flex-row gap-8 w-full animate-in zoom-in-95 duration-500">
            
            {/* Left Column: Settings & Preview */}
            <div className="flex flex-col gap-6 w-full lg:max-w-sm rounded-3xl border border-border bg-card p-6 md:p-8 shadow-sm h-fit">
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <h3 className="font-black text-xl text-foreground flex items-center gap-2">
                   <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/><path d="m9 9 10 10"/><path d="m19 9-10 10"/></svg>
                   Crop Settings
                </h3>
                {file && (
                  <button 
                    onClick={() => { setFile(null); setImgSrc(""); setCrop(undefined); setCompletedCrop(undefined); }}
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
                    <button onClick={() => toggleAspect(undefined)} className={`py-3 text-xs font-bold rounded-xl border transition-all ${aspect === undefined ? "bg-primary text-primary-foreground border-primary shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
                       Freeform
                    </button>
                    <button onClick={() => toggleAspect(1)} className={`py-3 text-xs font-bold rounded-xl border transition-all ${aspect === 1 ? "bg-primary text-primary-foreground border-primary shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
                       1:1 Square
                    </button>
                    <button onClick={() => toggleAspect(16 / 9)} className={`py-3 text-xs font-bold rounded-xl border transition-all ${aspect === 16 / 9 ? "bg-primary text-primary-foreground border-primary shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
                       16:9 Landscape
                    </button>
                    <button onClick={() => toggleAspect(9 / 16)} className={`py-3 text-xs font-bold rounded-xl border transition-all ${aspect === 9 / 16 ? "bg-primary text-primary-foreground border-primary shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
                       9:16 Portrait
                    </button>
                    <button onClick={() => toggleAspect(4 / 3)} className={`py-3 text-xs font-bold rounded-xl border transition-all ${aspect === 4 / 3 ? "bg-primary text-primary-foreground border-primary shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
                       4:3 Standard
                    </button>
                    <button onClick={() => toggleAspect(3 / 4)} className={`py-3 text-xs font-bold rounded-xl border transition-all ${aspect === 3 / 4 ? "bg-primary text-primary-foreground border-primary shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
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
                       <span className="text-xs font-bold text-muted-foreground">{!file ? "Upload an image first" : "Select an area to preview"}</span>
                    )}
                 </div>
              </div>

              <button 
                onClick={handleDownload}
                disabled={!completedCrop?.width || !completedCrop?.height || isProcessing}
                className="w-full mt-4 px-6 py-5 bg-primary text-primary-foreground text-lg font-black uppercase tracking-widest rounded-2xl hover:bg-primary-hover active:scale-95 transition-all shadow-xl disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <div className="w-6 h-6 border-4 border-primary-foreground border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>
                    </svg>
                    Download Crop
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
                     accept="image/*"
                     title="Upload Image to Crop"
                     subtitle="Drag and drop any JPG, PNG, or WEBP file here."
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
