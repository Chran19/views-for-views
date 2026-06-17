"use client";

import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import ToolLayout from "@/components/ToolLayout";
import exifr from "exifr";

export default function ExifDataTool() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [exifData, setExifData] = useState<Record<string, any> | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [strippedUrl, setStrippedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const f = acceptedFiles[0];
      setFile(f);
      setPreviewUrl(URL.createObjectURL(f));
      setExifData(null);
      setStrippedUrl(null);
      setError(null);
      
      try {
        const data = await exifr.parse(f);
        if (data && Object.keys(data).length > 0) {
          setExifData(data);
        } else {
          setExifData({});
        }
      } catch (err) {
        console.error(err);
        setExifData({});
      }
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
      "image/heic": [".heic"]
    },
    maxFiles: 1,
  });

  const removeExif = () => {
    if (!file || !previewUrl) return;
    setIsProcessing(true);
    
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setError("Failed to create canvas context.");
        setIsProcessing(false);
        return;
      }
      
      // Drawing to canvas naturally strips EXIF data
      ctx.drawImage(img, 0, 0);
      
      canvas.toBlob((blob) => {
        if (blob) {
          const newUrl = URL.createObjectURL(blob);
          setStrippedUrl(newUrl);
        } else {
          setError("Failed to generate stripped image.");
        }
        setIsProcessing(false);
      }, file.type, 1.0);
    };
    img.onerror = () => {
      setError("Failed to load image for processing.");
      setIsProcessing(false);
    };
    img.src = previewUrl;
  };

  const reset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (strippedUrl) URL.revokeObjectURL(strippedUrl);
    setFile(null);
    setPreviewUrl(null);
    setExifData(null);
    setIsProcessing(false);
    setStrippedUrl(null);
    setError(null);
  };

  const renderExifTable = () => {
    if (!exifData) return null;
    if (Object.keys(exifData).length === 0) {
      return (
        <div className="p-8 text-center text-muted-foreground bg-muted/20 rounded-xl border border-border">
          <svg className="mx-auto h-12 w-12 text-muted mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p>No EXIF data found in this image. It is already safe to share.</p>
        </div>
      );
    }

    return (
      <div className="rounded-xl border border-border overflow-hidden bg-surface">
        <div className="max-h-[300px] overflow-y-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/50 sticky top-0">
              <tr>
                <th className="px-4 py-3 border-b border-border font-medium">Property</th>
                <th className="px-4 py-3 border-b border-border font-medium">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {Object.entries(exifData).map(([key, value]) => {
                // Filter out complex array buffers or huge objects for UI
                if (typeof value === 'object' && value !== null && !(value instanceof Date)) {
                  if (Array.isArray(value) && value.length > 5) return null;
                }
                
                return (
                  <tr key={key} className="hover:bg-muted/20">
                    <td className="px-4 py-2.5 font-medium text-foreground">{key}</td>
                    <td className="px-4 py-2.5 text-muted-foreground break-all">
                      {value instanceof Date ? value.toLocaleString() : String(value)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <ToolLayout
      title="EXIF Data Viewer & Remover"
      description="View and remove hidden EXIF metadata (like GPS location, device info, and dates) from your photos instantly."
      slug="exif-data"
      howToUse={[
        "Drag and drop your photo into the upload area.",
        "Review the hidden EXIF metadata extracted from your image.",
        "Click 'Remove EXIF Data' to generate a clean, safe version.",
        "Download your newly secured photo."
      ]}
      features={[
        "100% free and unlimited",
        "Processes entirely in your browser (no server uploads)",
        "Strips GPS location, camera model, and dates",
        "Supports JPG, PNG, WEBP, and HEIC"
      ]}
      faqs={[
        {
          question: "What is EXIF data?",
          answer: "EXIF (Exchangeable Image File Format) data is hidden information embedded in your photos by your camera or smartphone. It often includes your exact GPS coordinates, the date and time the photo was taken, and device details."
        },
        {
          question: "Why should I remove it?",
          answer: "Sharing photos online with EXIF data intact can expose your home address or location history to strangers. It's highly recommended to strip this data before posting to public forums."
        },
        {
          question: "Is this secure?",
          answer: "Yes, our tool extracts and removes the EXIF data entirely within your browser. Your photos are never sent over the internet."
        }
      ]}
    >
      <div className="mx-auto max-w-3xl">
        {error && (
          <div className="mb-6 rounded-xl bg-destructive/10 p-4 text-sm text-destructive border border-destructive/20 flex items-center gap-2">
            <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        {!file && (
          <div
            {...getRootProps()}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-12 text-center transition-colors cursor-pointer ${
              isDragActive
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary hover:bg-muted/50"
            }`}
          >
            <input {...getInputProps()} />
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h3 className="mb-2 text-xl font-semibold text-foreground">
              {isDragActive ? "Drop your photo here" : "Select an Image"}
            </h3>
            <p className="text-sm text-muted-foreground">
              or drag and drop it here. Supports JPG, PNG, WEBP.
            </p>
          </div>
        )}

        {file && previewUrl && !strippedUrl && (
          <div className="space-y-6">
            <div className="rounded-xl border border-border bg-surface p-6">
              <div className="flex items-center justify-between mb-6 border-b border-border pb-4">
                <div className="flex items-center gap-4">
                  <div className="relative h-16 w-16 overflow-hidden rounded-lg border border-border bg-muted">
                    <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-foreground truncate max-w-[200px] sm:max-w-xs">{file.name}</h4>
                    <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>
                <button 
                  onClick={reset}
                  className="text-muted-foreground hover:text-destructive transition-colors p-2 rounded-lg hover:bg-muted"
                  aria-label="Remove file"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="mb-6">
                <h5 className="text-sm font-medium text-foreground mb-3 flex items-center justify-between">
                  <span>EXIF Metadata Found</span>
                  {exifData && Object.keys(exifData).length > 0 && (
                    <span className="bg-destructive/10 text-destructive text-xs px-2 py-1 rounded-md font-semibold">
                      {Object.keys(exifData).length} Data Points
                    </span>
                  )}
                </h5>
                {exifData === null ? (
                  <div className="py-8 text-center text-muted-foreground animate-pulse">Analyzing image...</div>
                ) : (
                  renderExifTable()
                )}
              </div>

              {exifData && Object.keys(exifData).length > 0 && (
                <button
                  onClick={removeExif}
                  disabled={isProcessing}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? (
                    <>
                      <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Scrubbing Data...
                    </>
                  ) : (
                    <>Remove EXIF Data</>
                  )}
                </button>
              )}
            </div>
          </div>
        )}

        {strippedUrl && (
          <div className="rounded-xl border border-border bg-surface p-8 text-center space-y-6 shadow-sm border-success/30">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h4 className="text-xl font-bold text-foreground">Image Secured!</h4>
              <p className="text-sm text-muted-foreground mt-2">All hidden EXIF data has been successfully removed from this image. It is now safe to share.</p>
            </div>
            
            <div className="flex gap-3 justify-center pt-2">
              <a 
                href={strippedUrl}
                download={`safe_${file?.name || 'image.jpg'}`}
                className="rounded-xl bg-success px-6 py-2.5 font-medium text-white shadow-sm shadow-success/20 hover:bg-success/90 transition-colors flex items-center gap-2 no-underline"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download Safe Image
              </a>
              <button 
                onClick={reset}
                className="rounded-xl bg-muted px-6 py-2.5 font-medium text-foreground hover:bg-muted/80 transition-colors"
              >
                Process Another
              </button>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
