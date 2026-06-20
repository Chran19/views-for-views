"use client";

import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import ToolLayout from "@/components/ToolLayout";
import { PDFDocument } from "pdf-lib";

export default function MergePDFTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [mergedUrl, setMergedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      setFiles(prev => [...prev, ...acceptedFiles]);
      setMergedUrl(null);
      setError(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
    },
  });

  const moveFile = (index: number, direction: 'up' | 'down') => {
    const newFiles = [...files];
    if (direction === 'up' && index > 0) {
      [newFiles[index - 1], newFiles[index]] = [newFiles[index], newFiles[index - 1]];
    } else if (direction === 'down' && index < newFiles.length - 1) {
      [newFiles[index], newFiles[index + 1]] = [newFiles[index + 1], newFiles[index]];
    }
    setFiles(newFiles);
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      setError("Please add at least 2 PDF files to merge.");
      return;
    }

    setIsProcessing(true);
    setError(null);
    
    try {
      const mergedPdf = await PDFDocument.create();

      for (const file of files) {
        const fileBuffer = await file.arrayBuffer();
        const pdf = await PDFDocument.load(fileBuffer);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }

      const mergedPdfFile = await mergedPdf.save();
      const blob = new Blob([mergedPdfFile as any], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      
      setMergedUrl(url);
    } catch (err) {
      console.error(err);
      setError("Failed to merge PDFs. One of the files might be corrupted or encrypted.");
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    if (mergedUrl) URL.revokeObjectURL(mergedUrl);
    setFiles([]);
    setIsProcessing(false);
    setMergedUrl(null);
    setError(null);
  };

  return (
    <ToolLayout
      title="Merge PDF Tool"
      description="Combine multiple PDF files into one single document. Easily reorder pages and merge PDFs directly in your browser."
      slug="merge-pdf"
      howToUse={[
        "Drag and drop two or more PDF files into the upload area.",
        "Reorder the files using the up and down arrows if needed.",
        "Click the 'Merge PDFs' button.",
        "Download your newly combined PDF file."
      ]}
      features={[
        "100% free and unlimited",
        "Processes entirely in your browser (no server uploads)",
        "Drag and drop reordering",
        "Preserves original PDF quality and formatting"
      ]}
      faqs={[
        {
          question: "Is it secure?",
          answer: "Yes! The merging process happens entirely in your web browser using JavaScript. Your files are never uploaded to any server."
        },
        {
          question: "Is there a limit on how many files I can merge?",
          answer: "There's no strict limit, but merging dozens of very large PDFs might consume a lot of memory in your browser and cause it to slow down."
        },
        {
          question: "Can I rearrange the order of the PDFs before merging?",
          answer: "Yes, you can use the arrow buttons next to each uploaded file to move it up or down in the merge queue."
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

        {!mergedUrl && (
          <>
            <div
              {...getRootProps()}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition-colors cursor-pointer mb-6 ${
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
                {isDragActive ? "Drop PDFs here" : "Add PDF files"}
              </h3>
              <p className="text-sm text-muted-foreground">
                Drag and drop your PDF files here, or click to browse.
              </p>
            </div>

            {files.length > 0 && (
              <div className="space-y-3 mb-6">
                {files.map((file, index) => (
                  <div key={`${file.name}-${index}`} className="flex items-center justify-between rounded-xl border border-border bg-surface p-3 shadow-sm">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="flex flex-col gap-1">
                        <button 
                          onClick={() => moveFile(index, 'up')} 
                          disabled={index === 0}
                          className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:hover:text-muted-foreground transition-colors"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
                        </button>
                        <button 
                          onClick={() => moveFile(index, 'down')} 
                          disabled={index === files.length - 1}
                          className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:hover:text-muted-foreground transition-colors"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                        </button>
                      </div>
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-medium text-foreground truncate">{file.name}</h4>
                        <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => removeFile(index)}
                      className="ml-2 shrink-0 text-muted-foreground hover:text-destructive transition-colors p-2 rounded-lg hover:bg-muted"
                      aria-label="Remove file"
                    >
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {files.length > 0 && (
              <button
                onClick={handleMerge}
                disabled={isProcessing || files.length < 2}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <>
                    <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Merging PDFs...
                  </>
                ) : (
                  <>Merge {files.length} PDFs</>
                )}
              </button>
            )}
          </>
        )}

        {mergedUrl && (
          <div className="rounded-xl border border-border bg-surface p-8 text-center space-y-6 shadow-sm border-success/30">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h4 className="text-xl font-bold text-foreground">Merge Successful!</h4>
              <p className="text-sm text-muted-foreground mt-2">Your files have been successfully combined into a single PDF.</p>
            </div>
            <div className="flex gap-3 justify-center">
              <a 
                href={mergedUrl}
                download="merged_document.pdf"
                className="rounded-xl bg-success px-6 py-2.5 font-medium text-white shadow-sm shadow-success/20 hover:bg-success/90 transition-colors flex items-center gap-2 no-underline"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download Merged PDF
              </a>
              <button 
                onClick={reset}
                className="rounded-xl bg-muted px-6 py-2.5 font-medium text-foreground hover:bg-muted/80 transition-colors"
              >
                Merge More
              </button>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
