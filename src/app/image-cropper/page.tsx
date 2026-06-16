"use client";

import { useState, useRef } from "react";
import ToolLayout from "@/components/ToolLayout";
import ImageDropzone from "@/components/ImageDropzone";
import ReactCrop, { type Crop, type PixelCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

export default function ImageCropperPage() {
  const [file, setFile] = useState<File | null>(null);
  const [imgSrc, setImgSrc] = useState("");
  const imgRef = useRef<HTMLImageElement>(null);
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();

  const handleFileSelect = (selectedFile: File) => {
    if (!selectedFile.type.startsWith("image/")) {
      alert("Please upload an image file.");
      return;
    }
    setFile(selectedFile);
    setCrop(undefined); // Reset crop on new image
    const reader = new FileReader();
    reader.addEventListener("load", () => setImgSrc(reader.result?.toString() || ""));
    reader.readAsDataURL(selectedFile);
  };

  const handleDownload = async () => {
    if (!completedCrop || !imgRef.current || !file) return;

    const image = imgRef.current;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    
    // Ensure we account for pixel density
    const pixelRatio = window.devicePixelRatio;

    canvas.width = Math.floor(completedCrop.width * scaleX * pixelRatio);
    canvas.height = Math.floor(completedCrop.height * scaleY * pixelRatio);

    ctx.scale(pixelRatio, pixelRatio);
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
      cropWidth,
      cropHeight
    );

    canvas.toBlob((blob) => {
      if (!blob) return;
      const previewUrl = window.URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.download = `cropped_${file.name}`;
      anchor.href = previewUrl;
      anchor.click();
      window.URL.revokeObjectURL(previewUrl);
    }, file.type);
  };

  return (
    <ToolLayout
      title="Image Cropper"
      description="Crop your images online instantly. Easily drag a crop box to remove unwanted areas or reframe your photos."
      slug="image-cropper"
      howToUse={[
        "Step 1: Drag and drop your image into the upload box.",
        "Step 2: Click and drag your mouse over the image to create a crop selection box.",
        "Step 3: Resize or move the crop box until it highlights the exact area you want to keep.",
        "Step 4: Click the 'Download Cropped Image' button.",
        "Step 5: Your perfectly cropped image will be saved to your device immediately."
      ]}
      features={[
        "100% Client-Side: Your photos are never uploaded to our servers",
        "Interactive drag-and-drop crop box for absolute precision",
        "Maintains original image quality (lossless crop)",
        "Supports ultra-high resolution images",
        "Mobile-friendly touch support for cropping on your phone"
      ]}
      faqs={[
        {
          question: "Will cropping reduce the quality of my image?",
          answer: "No, cropping simply cuts out the pixels outside of your selection. The pixels inside your selection remain exactly the same quality as your original image.",
        },
        {
          question: "Can I crop an image on my phone?",
          answer: "Yes! Our image cropper fully supports touch screens. Just tap and drag your finger across the image to create and adjust your crop box.",
        },
        {
          question: "Is there a file size limit?",
          answer: "No! Since all the cropping math happens inside your own browser using HTML5 Canvas, you can upload and crop massive 20MB+ files instantly without waiting for slow server uploads.",
        },
        {
          question: "What image formats are supported?",
          answer: "We support standard web formats including JPG/JPEG, PNG, and WEBP. Your downloaded image will retain its original format.",
        },
      ]}
    >
      <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full">
        
        {!file && (
          <ImageDropzone 
            onFileSelect={handleFileSelect}
            title="Upload Image to Crop"
            subtitle="Drag and drop any JPG, PNG, or WEBP file here."
          />
        )}

        {file && imgSrc && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-500 bg-surface p-4 sm:p-6 rounded-3xl border border-border shadow-sm">
            
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-foreground">Click & Drag to Crop</h3>
              <button 
                onClick={() => {
                  setFile(null);
                  setImgSrc("");
                  setCrop(undefined);
                  setCompletedCrop(undefined);
                }}
                className="text-sm font-semibold text-danger hover:underline"
              >
                Upload Different Image
              </button>
            </div>

            {/* Crop Area */}
            <div className="w-full rounded-2xl border-2 border-border overflow-hidden bg-checkerboard flex items-center justify-center bg-input p-2 sm:p-4">
              <ReactCrop
                crop={crop}
                onChange={(_, percentCrop) => setCrop(percentCrop)}
                onComplete={(c) => setCompletedCrop(c)}
                className="max-h-[60vh] max-w-full"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  ref={imgRef}
                  alt="Crop me"
                  src={imgSrc}
                  className="max-h-[60vh] max-w-full object-contain drop-shadow-md"
                />
              </ReactCrop>
            </div>

            <button 
              onClick={handleDownload}
              disabled={!completedCrop?.width || !completedCrop?.height}
              className="w-full px-6 py-4 bg-primary text-primary-foreground text-lg font-black uppercase tracking-wider rounded-xl hover:bg-primary-hover active:scale-95 transition-all shadow-lg disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/><path d="m9 9 10 10"/><path d="m19 9-10 10"/>
              </svg>
              Download Cropped Image
            </button>

          </div>
        )}

      </div>
    </ToolLayout>
  );
}
