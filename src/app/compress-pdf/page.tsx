"use client";

import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import ToolLayout from "@/components/ToolLayout";

export default function CompressPDFTool() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [compressionLevel, setCompressionLevel] = useState<"low" | "recommended" | "extreme">("recommended");

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setIsComplete(false);
      setProgress(0);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
    },
    maxFiles: 1,
  });

  const handleCompress = () => {
    if (!file) return;
    setIsProcessing(true);
    
    // Simulate processing
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.floor(Math.random() * 15) + 5;
      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(interval);
        setTimeout(() => {
          setIsProcessing(false);
          setIsComplete(true);
        }, 500);
      }
      setProgress(currentProgress);
    }, 300);
  };

  const reset = () => {
    setFile(null);
    setIsProcessing(false);
    setProgress(0);
    setIsComplete(false);
  };

  const originalSizeMB = file ? (file.size / 1024 / 1024).toFixed(2) : "0";
  // Mock savings based on level
  const savingsMultiplier = compressionLevel === "low" ? 0.8 : compressionLevel === "recommended" ? 0.4 : 0.15;
  const newSizeMB = file ? (file.size * savingsMultiplier / 1024 / 1024).toFixed(2) : "0";
  const percentSaved = Math.round((1 - savingsMultiplier) * 100);

  return (
    <ToolLayout
      title="Compress PDF Tool"
      description="Reduce the file size of your PDF documents while maintaining the best possible quality. Perfect for optimizing PDFs for email attachments."
      slug="compress-pdf"
      howToUse={[
        "Drag and drop your PDF file into the upload area.",
        "Choose your desired compression level (Recommended is best for most files).",
        "Click the 'Compress PDF' button.",
        "Download your newly shrunk PDF file."
      ]}
      features={[
        "Significantly reduces file sizes",
        "Maintains high visual quality",
        "Fast processing speeds",
        "Secure (files are never stored permanently)"
      ]}
      faqs={[
        {
          question: "Will the quality of my PDF drop?",
          answer: "Our 'Recommended' setting balances file size and quality perfectly so you won't notice a visual difference. 'Extreme' compression might slightly degrade image quality to achieve the smallest possible file size."
        },
        {
          question: "Is this tool free to use?",
          answer: "Yes! You can compress your PDF files for free."
        },
        {
          question: "Why do I need to compress PDFs?",
          answer: "Many email clients and web portals have strict file size limits (like 25MB). Compressing your PDF allows you to easily share and upload them without hitting these limits."
        }
      ]}
    >
      <div className="mx-auto max-w-2xl">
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
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            </div>
            <h3 className="mb-2 text-xl font-semibold text-foreground">
              {isDragActive ? "Drop your PDF here" : "Select PDF file"}
            </h3>
            <p className="text-sm text-muted-foreground">
              or drag and drop it here. Maximum file size 100MB.
            </p>
          </div>
        )}

        {file && !isProcessing && !isComplete && (
          <div className="rounded-xl border border-border bg-surface p-6">
            <div className="flex items-center justify-between mb-6 border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-foreground truncate max-w-[200px] sm:max-w-xs">{file.name}</h4>
                  <p className="text-xs text-muted-foreground">{originalSizeMB} MB</p>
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

            <div className="mb-8">
              <h5 className="text-sm font-medium text-foreground mb-3">Compression Level</h5>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  onClick={() => setCompressionLevel("low")}
                  className={`p-3 text-left rounded-xl border transition-colors ${
                    compressionLevel === "low" 
                      ? "border-primary bg-primary/5 ring-1 ring-primary" 
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="font-medium text-sm">Low Compression</div>
                  <div className="text-xs text-muted-foreground mt-1">High quality, less compression</div>
                </button>
                <button
                  onClick={() => setCompressionLevel("recommended")}
                  className={`p-3 text-left rounded-xl border transition-colors ${
                    compressionLevel === "recommended" 
                      ? "border-primary bg-primary/5 ring-1 ring-primary" 
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="font-medium text-sm flex items-center justify-between">
                    Recommended
                    {compressionLevel === "recommended" && <span className="flex h-2 w-2 rounded-full bg-primary"></span>}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">Good quality, good compression</div>
                </button>
                <button
                  onClick={() => setCompressionLevel("extreme")}
                  className={`p-3 text-left rounded-xl border transition-colors ${
                    compressionLevel === "extreme" 
                      ? "border-primary bg-primary/5 ring-1 ring-primary" 
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="font-medium text-sm">Extreme Compression</div>
                  <div className="text-xs text-muted-foreground mt-1">Less quality, high compression</div>
                </button>
              </div>
            </div>

            <button
              onClick={handleCompress}
              className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20"
            >
              Compress PDF
            </button>
          </div>
        )}

        {isProcessing && (
          <div className="rounded-xl border border-border bg-surface p-8 text-center space-y-6">
            <div className="relative mx-auto h-20 w-20">
              <svg className="h-full w-full animate-spin text-muted" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-semibold text-primary">{progress}%</span>
              </div>
            </div>
            <div>
              <h4 className="text-lg font-medium text-foreground">Compressing your PDF...</h4>
              <p className="text-sm text-muted-foreground mt-1">Applying {compressionLevel} compression algorithms.</p>
            </div>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary transition-all duration-300 ease-out" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        )}

        {isComplete && (
          <div className="rounded-xl border border-border bg-surface p-8 text-center space-y-6 shadow-sm border-success/30">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h4 className="text-xl font-bold text-foreground">Compression Successful!</h4>
              <p className="text-sm text-muted-foreground mt-2">Your PDF is now {percentSaved}% smaller. (Note: API Integration Required for actual compression)</p>
            </div>
            
            <div className="flex items-center justify-center gap-6 p-4 bg-muted/30 rounded-xl border border-border/50">
              <div className="text-center">
                <div className="text-xs text-muted-foreground mb-1">Original</div>
                <div className="text-lg font-medium text-foreground line-through opacity-50">{originalSizeMB} MB</div>
              </div>
              <div className="text-muted-foreground">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </div>
              <div className="text-center">
                <div className="text-xs text-success font-medium mb-1">Compressed</div>
                <div className="text-2xl font-bold text-success">{newSizeMB} MB</div>
              </div>
            </div>

            <div className="flex gap-3 justify-center pt-2">
              <button 
                className="rounded-xl bg-success px-6 py-2.5 font-medium text-white shadow-sm shadow-success/20 hover:bg-success/90 transition-colors flex items-center gap-2"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download PDF
              </button>
              <button 
                onClick={reset}
                className="rounded-xl bg-muted px-6 py-2.5 font-medium text-foreground hover:bg-muted/80 transition-colors"
              >
                Compress Another
              </button>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
