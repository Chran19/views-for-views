"use client";

import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import ToolLayout from "@/components/ToolLayout";
import { PDFDocument } from "pdf-lib";

export default function SplitPDFTool() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [splitUrl, setSplitUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  
  const [startPage, setStartPage] = useState<number>(1);
  const [endPage, setEndPage] = useState<number>(1);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const f = acceptedFiles[0];
      setFile(f);
      setSplitUrl(null);
      setError(null);
      
      try {
        const fileBuffer = await f.arrayBuffer();
        const pdf = await PDFDocument.load(fileBuffer);
        const count = pdf.getPageCount();
        setPageCount(count);
        setStartPage(1);
        setEndPage(count);
      } catch (err) {
        console.error(err);
        setError("Failed to read PDF. The file might be corrupted or encrypted.");
        setFile(null);
      }
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
    },
    maxFiles: 1,
  });

  const handleSplit = async () => {
    if (!file) return;
    
    if (startPage < 1 || startPage > pageCount || endPage < startPage || endPage > pageCount) {
      setError(`Please select a valid range between 1 and ${pageCount}.`);
      return;
    }

    setIsProcessing(true);
    setError(null);
    
    try {
      const fileBuffer = await file.arrayBuffer();
      const pdf = await PDFDocument.load(fileBuffer);
      const splitPdf = await PDFDocument.create();

      // Get 0-indexed page indices to extract
      const indices = [];
      for (let i = startPage - 1; i < endPage; i++) {
        indices.push(i);
      }

      const copiedPages = await splitPdf.copyPages(pdf, indices);
      copiedPages.forEach((page) => splitPdf.addPage(page));

      const splitPdfFile = await splitPdf.save();
      const blob = new Blob([splitPdfFile as any], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      
      setSplitUrl(url);
    } catch (err) {
      console.error(err);
      setError("An error occurred while splitting the PDF.");
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    if (splitUrl) URL.revokeObjectURL(splitUrl);
    setFile(null);
    setIsProcessing(false);
    setSplitUrl(null);
    setError(null);
    setPageCount(0);
  };

  return (
    <ToolLayout
      title="Split PDF Tool"
      description="Extract specific pages from a PDF file easily. Enter a page range and instantly generate a new PDF with just those pages."
      slug="split-pdf"
      howToUse={[
        "Drag and drop your PDF file into the upload area.",
        "Enter the starting page and ending page you want to extract.",
        "Click the 'Extract Pages' button.",
        "Download your new, split PDF file."
      ]}
      features={[
        "100% free and unlimited",
        "Processes entirely in your browser (no server uploads)",
        "Fast extraction using modern WebAssembly",
        "Preserves original PDF quality and formatting"
      ]}
      faqs={[
        {
          question: "Is it secure?",
          answer: "Yes! The splitting process happens entirely in your web browser using JavaScript. Your files are never uploaded to any server."
        },
        {
          question: "Can I extract a single page?",
          answer: "Yes, just set the 'From Page' and 'To Page' to the exact same number."
        },
        {
          question: "Will it reduce the file size?",
          answer: "Usually, yes. Since you are extracting only a portion of the pages, the resulting PDF will generally be smaller than the original."
        }
      ]}
    >
      <div className="mx-auto max-w-2xl">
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
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <h3 className="mb-2 text-xl font-semibold text-foreground">
              {isDragActive ? "Drop PDF here" : "Select PDF file"}
            </h3>
            <p className="text-sm text-muted-foreground">
              or drag and drop it here.
            </p>
          </div>
        )}

        {file && !splitUrl && (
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
                  <p className="text-xs text-muted-foreground">{pageCount} Pages • {(file.size / 1024 / 1024).toFixed(2)} MB</p>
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

            <div className="mb-8 p-4 bg-muted/30 rounded-xl border border-border/50">
              <h5 className="text-sm font-medium text-foreground mb-4">Extract Page Range</h5>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <label className="block text-xs text-muted-foreground mb-1">From Page</label>
                  <input 
                    type="number" 
                    min="1" 
                    max={pageCount}
                    value={startPage}
                    onChange={(e) => setStartPage(Number(e.target.value))}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="mt-5 text-muted-foreground">—</div>
                <div className="flex-1">
                  <label className="block text-xs text-muted-foreground mb-1">To Page</label>
                  <input 
                    type="number" 
                    min={startPage} 
                    max={pageCount}
                    value={endPage}
                    onChange={(e) => setEndPage(Number(e.target.value))}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                This will extract <strong>{(endPage - startPage) + 1}</strong> page(s) into a new PDF.
              </p>
            </div>

            <button
              onClick={handleSplit}
              disabled={isProcessing || startPage < 1 || endPage > pageCount || endPage < startPage}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? (
                <>
                  <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Extracting Pages...
                </>
              ) : (
                <>Extract Pages</>
              )}
            </button>
          </div>
        )}

        {splitUrl && (
          <div className="rounded-xl border border-border bg-surface p-8 text-center space-y-6 shadow-sm border-success/30">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h4 className="text-xl font-bold text-foreground">Extraction Successful!</h4>
              <p className="text-sm text-muted-foreground mt-2">Your selected pages have been extracted into a new PDF.</p>
            </div>
            <div className="flex gap-3 justify-center">
              <a 
                href={splitUrl}
                download={`extracted_pages_${startPage}-${endPage}.pdf`}
                className="rounded-xl bg-success px-6 py-2.5 font-medium text-white shadow-sm shadow-success/20 hover:bg-success/90 transition-colors flex items-center gap-2 no-underline"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download PDF
              </a>
              <button 
                onClick={reset}
                className="rounded-xl bg-muted px-6 py-2.5 font-medium text-foreground hover:bg-muted/80 transition-colors"
              >
                Extract More
              </button>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
