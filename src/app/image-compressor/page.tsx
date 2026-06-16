"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";
import ImageDropzone from "@/components/ImageDropzone";

export default function ImageCompressorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [imageObj, setImageObj] = useState<HTMLImageElement | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null);
  const [quality, setQuality] = useState(80);
  const [isCompressing, setIsCompressing] = useState(false);

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    const url = URL.createObjectURL(selectedFile);
    setOriginalUrl(url);

    const img = new Image();
    img.onload = () => setImageObj(img);
    img.src = url;
  };

  useEffect(() => {
    if (imageObj && file) {
      compressImage();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageObj, quality]);

  const compressImage = () => {
    if (!imageObj || !file) return;
    setIsCompressing(true);

    // Use setTimeout to allow UI to update loading state if needed
    setTimeout(() => {
      const canvas = document.createElement("canvas");
      canvas.width = imageObj.width;
      canvas.height = imageObj.height;
      const ctx = canvas.getContext("2d");
      
      if (!ctx) {
        setIsCompressing(false);
        return;
      }
      
      ctx.drawImage(imageObj, 0, 0);

      // We use JPEG for JPGs, and WebP for PNGs/WEBP to maintain good compression and transparency
      let outType = file.type;
      if (outType === "image/png") {
        outType = "image/webp"; // WebP supports transparency and has a quality parameter, PNG does not
      }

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
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const calculateSavings = () => {
    if (!file || !compressedBlob) return 0;
    const saved = file.size - compressedBlob.size;
    if (saved <= 0) return 0;
    return ((saved / file.size) * 100).toFixed(1);
  };

  return (
    <ToolLayout
      title="Image Compressor"
      description="Compress JPG, PNG, and WEBP images instantly. Reduce file size locally in your browser without uploading to any server."
      slug="image-compressor"
      howToUse={[
        "Step 1: Click the upload box or drag and drop your image (JPG, PNG, WEBP).",
        "Step 2: Use the quality slider to adjust the compression level.",
        "Step 3: Preview the compressed image and see exactly how much file size you saved.",
        "Step 4: Click the Download button to save the compressed image to your device.",
        "Step 5: Need to compress another? Just upload a new file!"
      ]}
      features={[
        "100% Private: Images are processed entirely in your browser using HTML5 Canvas",
        "Zero server uploads: Your photos never leave your device",
        "Live Preview: See the quality and file size update instantly as you move the slider",
        "Supports JPG, PNG, and WEBP formats natively",
        "Intelligently converts PNGs to WEBP for massive file size savings while keeping transparency",
        "Fast and completely free to use without any limitations"
      ]}
      faqs={[
        {
          question: "How does the image compressor work without a server?",
          answer: "We use modern HTML5 Canvas technology built directly into your web browser. When you upload a photo, your browser redraws the image and applies native compression algorithms, completely bypassing the need for a backend server.",
        },
        {
          question: "Is it safe to compress private or sensitive photos here?",
          answer: "Absolutely. Because this tool is 100% client-side, your images are never uploaded to the internet. They stay strictly on your local computer or phone's memory.",
        },
        {
          question: "Why did my PNG file convert to WEBP?",
          answer: "The standard PNG format is 'lossless', meaning it cannot be compressed using a quality slider. To give you massive file size reductions while still preserving your transparent backgrounds, we automatically compress PNGs into the modern, highly efficient WEBP format.",
        },
        {
          question: "What is the best quality percentage to use?",
          answer: "For most web uses (like social media or website backgrounds), a quality setting between 70% and 80% provides the perfect balance. It drastically reduces the file size while keeping the visual quality almost identical to the original.",
        },
      ]}
    >
      <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full">
        
        {/* Upload Area */}
        {!file && (
          <ImageDropzone 
            onFileSelect={handleFileSelect}
            title="Upload Image to Compress"
            subtitle="Click or drag and drop a JPG, PNG, or WEBP file here."
          />
        )}

        {/* Compression Interface */}
        {file && originalUrl && compressedUrl && compressedBlob && (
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
              
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <label className="text-sm font-bold text-foreground shrink-0">Quality: {quality}%</label>
                <input 
                  type="range" 
                  min="1" 
                  max="100" 
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full sm:w-48 accent-primary"
                />
              </div>

              <a 
                href={compressedUrl}
                download={`compressed_${file.name.replace(/\.[^/.]+$/, "")}.${file.type === 'image/png' ? 'webp' : file.type.split('/')[1]}`}
                className="w-full sm:w-auto px-6 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary-hover transition-colors shadow-md text-center"
              >
                Download Compressed
              </a>
            </div>

            {/* Comparison Grid */}
            <div className="grid sm:grid-cols-2 gap-6">
              
              {/* Original */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-foreground flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-muted-foreground"></span>
                    Original
                  </h3>
                  <span className="text-sm font-mono bg-muted px-2 py-1 rounded-md text-foreground">
                    {formatSize(file.size)}
                  </span>
                </div>
                <div className="aspect-square w-full rounded-2xl border-2 border-border overflow-hidden bg-checkerboard flex items-center justify-center bg-input">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={originalUrl} alt="Original" className="max-w-full max-h-full object-contain" />
                </div>
              </div>

              {/* Compressed */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-primary flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-success animate-pulse"></span>
                    Compressed
                  </h3>
                  <span className="text-sm font-mono bg-primary/10 text-primary font-bold px-2 py-1 rounded-md">
                    {formatSize(compressedBlob.size)}
                  </span>
                </div>
                <div className="relative aspect-square w-full rounded-2xl border-2 border-primary/30 overflow-hidden bg-checkerboard flex items-center justify-center bg-input">
                  {isCompressing && (
                    <div className="absolute inset-0 bg-background/50 backdrop-blur-sm flex items-center justify-center z-10">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  )}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={compressedUrl} alt="Compressed" className="max-w-full max-h-full object-contain" />
                  
                  {/* Savings Badge */}
                  {Number(calculateSavings()) > 0 && (
                    <div className="absolute top-4 right-4 bg-success text-success-foreground text-sm font-black px-3 py-1.5 rounded-full shadow-lg transform rotate-3">
                      -{calculateSavings()}% Smaller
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
