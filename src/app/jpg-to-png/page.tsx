"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import ImageDropzone from "@/components/ImageDropzone";

export default function JpgToPngPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [convertedUrl, setConvertedUrl] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);

  const handleFileSelect = (selectedFile: File) => {
    if (selectedFile.type !== "image/jpeg" && selectedFile.type !== "image/jpg") {
      alert("Please upload a JPG or JPEG file.");
      return;
    }
    setFile(selectedFile);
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
          const a = document.createElement("a");
          a.href = url;
          a.download = file.name.replace(/\.[^/.]+$/, ".png");
          a.click();
        }
        setIsConverting(false);
      }, "image/png");
    };
    img.src = previewUrl;
  };

  return (
    <ToolLayout
      title="JPG to PNG Converter"
      description="Losslessly convert standard JPG/JPEG images into the high-quality PNG format online. Fast, free, and completely secure."
      slug="jpg-to-png"
      howToUse={[
        "Step 1: Drag and drop your JPG/JPEG image into the upload box.",
        "Step 2: Preview the image to confirm it's correct.",
        "Step 3: Click the 'Convert to PNG & Download' button.",
        "Step 4: Our tool instantly redraws your image into the PNG format without any quality loss.",
        "Step 5: The converted PNG file will download automatically."
      ]}
      features={[
        "100% Client-Side: Your images never leave your local device",
        "Lightning fast native HTML5 Canvas processing",
        "Lossless conversion from JPG to PNG",
        "No file size limits or paywalls",
        "Drag and drop interface for instant uploading"
      ]}
      faqs={[
        {
          question: "Will converting a JPG to a PNG increase the quality?",
          answer: "No, converting a JPG to a PNG will not miraculously improve its visual quality, as the original data has already been compressed. However, it will prevent any further compression loss, as PNG is a lossless format.",
        },
        {
          question: "Why would I want to convert JPG to PNG?",
          answer: "You might need a PNG if a specific software, website, or form only accepts PNG files. PNGs are also excellent if you plan on doing heavy editing and don't want the image to degrade further every time you save it.",
        },
        {
          question: "Is there a limit to how many images I can convert?",
          answer: "No! Since all processing happens locally inside your browser, there are absolutely no limits on the number of conversions or the file size of your images.",
        },
        {
          question: "Is my privacy guaranteed?",
          answer: "100%. We do not have a backend server for image processing. Your photos are read, converted, and downloaded entirely within your computer or phone's memory.",
        },
      ]}
    >
      <div className="flex flex-col gap-8 max-w-2xl mx-auto w-full">
        
        {!file && (
          <ImageDropzone 
            onFileSelect={handleFileSelect}
            accept="image/jpeg, image/jpg"
            title="Upload JPG Image"
            subtitle="Drag and drop your .jpg or .jpeg file here."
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
                }}
                className="text-sm font-semibold text-danger hover:underline"
              >
                Cancel
              </button>
            </div>

            <div className="aspect-video w-full rounded-2xl border-2 border-border overflow-hidden flex items-center justify-center bg-input p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt="Preview" className="max-w-full max-h-full object-contain drop-shadow-lg" />
            </div>

            <p className="text-sm text-muted-foreground text-center">
              File: <span className="font-semibold text-foreground">{file.name}</span>
            </p>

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
                  Convert to PNG & Download
                </>
              )}
            </button>

            {convertedUrl && (
              <div className="mt-4 p-4 rounded-xl bg-success/10 border border-success/20 text-success text-center font-bold animate-in zoom-in">
                Success! Your PNG file has been downloaded.
              </div>
            )}

          </div>
        )}

      </div>
    </ToolLayout>
  );
}
