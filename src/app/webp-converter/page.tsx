"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import ImageDropzone from "@/components/ImageDropzone";

export default function WebpConverterPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [convertedUrl, setConvertedUrl] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [originalSize, setOriginalSize] = useState<number | null>(null);
  const [newSize, setNewSize] = useState<number | null>(null);

  const handleFileSelect = (selectedFile: File) => {
    if (!selectedFile.type.startsWith("image/")) {
      alert("Please upload an image file (JPG or PNG).");
      return;
    }
    setFile(selectedFile);
    setOriginalSize(selectedFile.size);
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
  };

  const handleConvert = () => {
    if (!previewUrl || !file) return;
    setIsConverting(true);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      
      if (!ctx) {
        setIsConverting(false);
        return;
      }

      ctx.drawImage(img, 0, 0);

      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          setConvertedUrl(url);
          setNewSize(blob.size);
          const a = document.createElement("a");
          a.href = url;
          a.download = file.name.replace(/\.[^/.]+$/, ".webp");
          a.click();
        }
        setIsConverting(false);
      }, "image/webp", 0.85); // 0.85 is the sweet spot for WEBP quality vs size
    };
    img.src = previewUrl;
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <ToolLayout
      title="Convert to WEBP"
      description="Modernize your website by converting PNG and JPG images to the Google WebP format for massive SEO gains."
      slug="webp-converter"
      howToUse={[
        "Step 1: Drag and drop your JPG or PNG image into the upload box.",
        "Step 2: Preview the image to confirm it's correct.",
        "Step 3: Click the 'Convert to WEBP & Download' button.",
        "Step 4: Our tool instantly redraws and compresses your image into the modern WebP format.",
        "Step 5: Compare the original size to the new WebP size!"
      ]}
      features={[
        "100% Client-Side: Your images never leave your local device",
        "Massive file size reduction (often 30-50% smaller than JPG)",
        "Perfect for improving Google PageSpeed / Core Web Vitals",
        "Fully supports transparent backgrounds from PNG files",
        "Drag and drop interface for instant uploading"
      ]}
      faqs={[
        {
          question: "What is WEBP?",
          answer: "WebP is a modern image format created by Google that provides superior lossless and lossy compression for images on the web. Using WebP allows developers to create smaller, richer images that make the web faster.",
        },
        {
          question: "Will WEBP support transparent backgrounds?",
          answer: "Yes! Unlike JPG, the WebP format perfectly supports alpha-channel transparency, making it the ultimate replacement for both JPGs and PNGs.",
        },
        {
          question: "Do all browsers support WEBP?",
          answer: "Currently, WebP is natively supported in over 97% of web browsers worldwide, including Chrome, Safari, Firefox, and Edge. It is the absolute standard for modern web development.",
        },
        {
          question: "Is there a limit to how many images I can convert?",
          answer: "No! Since all processing happens locally inside your browser, there are absolutely no limits on the number of conversions or the file size of your images.",
        },
      ]}
    >
      <div className="flex flex-col gap-8 max-w-2xl mx-auto w-full">
        
        {!file && (
          <ImageDropzone 
            onFileSelect={handleFileSelect}
            accept="image/jpeg, image/jpg, image/png"
            title="Upload Image to Convert"
            subtitle="Drag and drop your .jpg or .png file here."
          />
        )}

        {file && previewUrl && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-500 bg-surface p-6 rounded-3xl border border-border shadow-sm">
            
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-foreground">Ready to Convert</h3>
              <button 
                onClick={() => {
                  setFile(null);
                  setPreviewUrl(null);
                  setConvertedUrl(null);
                  setOriginalSize(null);
                  setNewSize(null);
                }}
                className="text-sm font-semibold text-danger hover:underline"
              >
                Cancel
              </button>
            </div>

            <div className="aspect-video w-full rounded-2xl border-2 border-border overflow-hidden bg-checkerboard flex items-center justify-center bg-input p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt="Preview" className="max-w-full max-h-full object-contain drop-shadow-lg" />
            </div>

            <div className="flex items-center justify-between px-2">
              <p className="text-sm text-muted-foreground">
                File: <span className="font-semibold text-foreground line-clamp-1 max-w-[200px]">{file.name}</span>
              </p>
              <p className="text-sm text-muted-foreground">
                Size: <span className="font-semibold text-foreground">{originalSize ? formatSize(originalSize) : ""}</span>
              </p>
            </div>

            <button 
              onClick={handleConvert}
              disabled={isConverting}
              className="w-full px-6 py-4 bg-primary text-primary-foreground text-lg font-black uppercase tracking-wider rounded-xl hover:bg-primary-hover active:scale-95 transition-all shadow-lg disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
            >
              {isConverting ? (
                <div className="w-6 h-6 border-4 border-primary-foreground border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>
                  </svg>
                  Convert to WEBP & Download
                </>
              )}
            </button>

            {convertedUrl && newSize && originalSize && (
              <div className="mt-4 p-4 rounded-xl bg-success/10 border border-success/20 text-success text-center flex flex-col gap-1 animate-in zoom-in">
                <span className="font-bold">Success! Your WEBP file has been downloaded.</span>
                <span className="text-sm opacity-90">
                  New size: {formatSize(newSize)} (You saved {((originalSize - newSize) / originalSize * 100).toFixed(1)}%)
                </span>
              </div>
            )}

          </div>
        )}

      </div>
    </ToolLayout>
  );
}
