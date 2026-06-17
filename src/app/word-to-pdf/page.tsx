"use client";

import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import ToolLayout from "@/components/ToolLayout";

export default function WordToPDFTool() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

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
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
    maxFiles: 1,
  });

  const handleConvert = () => {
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
    }, 400);
  };

  const reset = () => {
    setFile(null);
    setIsProcessing(false);
    setProgress(0);
    setIsComplete(false);
  };

  return (
    <ToolLayout
      title="Word to PDF Converter"
      description="Convert your Word documents (.doc, .docx) to high-quality PDF files instantly. Secure and fast conversion."
      slug="word-to-pdf"
      howToUse={[
        "Drag and drop your Word document into the upload area.",
        "Click the 'Convert to PDF' button.",
        "Wait a few seconds while our engine processes your document.",
        "Download your high-quality PDF file."
      ]}
      features={[
        "Preserves exact document layout and fonts",
        "Fast processing speeds",
        "Secure (files are never stored permanently)",
        "Works on all devices without installing Word"
      ]}
      faqs={[
        {
          question: "Is this converter free?",
          answer: "Yes, you can convert Word documents to PDF for free."
        },
        {
          question: "Will my document formatting change?",
          answer: "No, our conversion engine locks your document formatting so your PDF will look exactly like your original Word document."
        },
        {
          question: "Are my files secure?",
          answer: "Absolutely. All files are processed over a secure connection and are immediately deleted from our servers after conversion."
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
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="mb-2 text-xl font-semibold text-foreground">
              {isDragActive ? "Drop your Word file here" : "Select Word file"}
            </h3>
            <p className="text-sm text-muted-foreground">
              or drag and drop it here. Supports .doc and .docx files up to 10MB.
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
            <button
              onClick={handleConvert}
              className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20"
            >
              Convert to PDF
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
              <h4 className="text-lg font-medium text-foreground">Converting document...</h4>
              <p className="text-sm text-muted-foreground mt-1">This may take a few moments depending on the file size.</p>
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
              <h4 className="text-xl font-bold text-foreground">Conversion Successful!</h4>
              <p className="text-sm text-muted-foreground mt-2">Your PDF document is ready to download. (Note: API Integration Required for actual conversion)</p>
            </div>
            <div className="flex gap-3 justify-center">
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
                Convert Another
              </button>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
