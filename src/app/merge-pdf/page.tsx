"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { useDropzone } from "react-dropzone";
import { PDFDocument } from "pdf-lib";
import Link from "next/link";
import { getRelatedTools } from "@/lib/tools";
import ShareButton from "@/components/ShareButton";

interface PDFFile {
  id: string;
  file: File;
  previewUrl: string;
}

const HOW_TO_USE = [
  { title: "Upload Files", desc: "Drag and drop two or more PDF files into the upload area.", icon: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" },
  { title: "Preview Files", desc: "Identify your PDFs through the visual thumbnails.", icon: "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" },
  { title: "Reorder Files", desc: "Drag and drop the PDF cards to reorder them.", icon: "M8 9l4-4 4 4m0 6l-4 4-4-4" },
  { title: "Merge PDFs", desc: "Click the 'Merge PDF' button on the right side.", icon: "M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" },
  { title: "Download", desc: "Download your newly combined PDF file instantly.", icon: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" }
];

const FEATURES = [
  "100% free and unlimited",
  "Processes entirely in your browser (no server uploads)",
  "Visual PDF thumbnails for easy identification",
  "Native drag-and-drop reordering interface",
  "Preserves original PDF quality and formatting"
];

const FAQS = [
  {
    question: "Is my file uploaded to your server?",
    answer: "No, the entire merging process happens locally inside your web browser. Your files never leave your device."
  },
  {
    question: "Will the merged PDF quality be reduced?",
    answer: "No, our tool preserves the exact original quality and formatting of all pages in your documents."
  },
  {
    question: "How many PDF files can I merge at once?",
    answer: "There's no strict limit, but merging dozens of very large PDFs might consume a lot of memory in your browser."
  }
];

export default function MergePDFTool() {
  const [pdfFiles, setPdfFiles] = useState<PDFFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [mergedUrl, setMergedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const related = getRelatedTools('merge-pdf', 4);

  // Drag and Drop state
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);
  const [activeDragIndex, setActiveDragIndex] = useState<number | null>(null);
  const [activeDragOverIndex, setActiveDragOverIndex] = useState<number | null>(null);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      pdfFiles.forEach(f => URL.revokeObjectURL(f.previewUrl));
      if (mergedUrl) URL.revokeObjectURL(mergedUrl);
    };
  }, [pdfFiles, mergedUrl]);

  const onDropFiles = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const newFiles = acceptedFiles.map(f => ({
        id: Math.random().toString(36).substring(2, 9),
        file: f,
        previewUrl: URL.createObjectURL(f)
      }));
      setPdfFiles(prev => [...prev, ...newFiles]);
      setMergedUrl(null);
      setError(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: onDropFiles,
    accept: {
      "application/pdf": [".pdf"],
    },
    noClick: pdfFiles.length > 0,
  });

  const removeFile = (index: number) => {
    setPdfFiles(prev => {
      const newFiles = [...prev];
      URL.revokeObjectURL(newFiles[index].previewUrl);
      newFiles.splice(index, 1);
      return newFiles;
    });
  };

  const handleMerge = async () => {
    if (pdfFiles.length < 2) {
      setError("Please add at least 2 PDF files to merge.");
      return;
    }

    setIsProcessing(true);
    setError(null);
    
    try {
      const mergedPdf = await PDFDocument.create();

      for (const pdfObj of pdfFiles) {
        const fileBuffer = await pdfObj.file.arrayBuffer();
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
    pdfFiles.forEach(f => URL.revokeObjectURL(f.previewUrl));
    setPdfFiles([]);
    setIsProcessing(false);
    setMergedUrl(null);
    setError(null);
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    dragItem.current = index;
    setTimeout(() => setActiveDragIndex(index), 0);
  };

  const handleDragEnter = (e: React.DragEvent, index: number) => {
    dragOverItem.current = index;
    setActiveDragOverIndex(index);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDragEnd = () => {
    if (
      dragItem.current !== null && 
      dragOverItem.current !== null && 
      dragItem.current !== dragOverItem.current
    ) {
      const newFiles = [...pdfFiles];
      const draggedItemContent = newFiles.splice(dragItem.current, 1)[0];
      newFiles.splice(dragOverItem.current, 0, draggedItemContent);
      setPdfFiles(newFiles);
    }
    
    dragItem.current = null;
    dragOverItem.current = null;
    setActiveDragIndex(null);
    setActiveDragOverIndex(null);
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/30">
      <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8 flex flex-col gap-8">
        
        {/* Breadcrumb */}
        <nav className="text-sm text-muted-foreground font-medium" aria-label="Breadcrumb">
          <ol className="flex items-center gap-2 list-none p-0 m-0">
            <li><Link href="/" className="hover:text-primary transition-colors">Home</Link></li>
            <li>/</li>
            <li className="text-foreground">Merge PDF</li>
          </ol>
        </nav>



        {error && (
          <div className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive border border-destructive/20 flex items-center gap-2">
            <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        {/* Main Workspace (Two Columns) */}
        {!mergedUrl ? (
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Left Card: Upload & Arrange */}
            <div className="flex-1 bg-card border border-border rounded-[24px] p-6 lg:p-8 flex flex-col min-h-[500px]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-foreground">Upload & Arrange Files</h2>
                  <p className="text-sm text-muted-foreground mt-1">Drag and drop your PDF files or click to browse</p>
                </div>
                {pdfFiles.length > 0 && (
                  <button 
                    onClick={() => {
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.multiple = true;
                      input.accept = 'application/pdf';
                      input.onchange = (e: any) => {
                        if (e.target.files) onDropFiles(Array.from(e.target.files));
                      };
                      input.click();
                    }}
                    className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-primary text-primary font-semibold hover:bg-primary/10 transition-colors"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                    Add More Files
                  </button>
                )}
              </div>

              <div 
                {...getRootProps()} 
                className={`flex-1 relative transition-all outline-none flex flex-col`}
              >
                <input {...getInputProps()} />

                {isDragActive && pdfFiles.length > 0 && (
                  <div className="absolute inset-0 z-50 rounded-2xl bg-primary/20 backdrop-blur-sm border-2 border-primary border-dashed flex items-center justify-center pointer-events-none">
                    <h3 className="text-2xl font-bold text-primary px-8 py-4 bg-card/90 rounded-full shadow-2xl">
                      Drop PDFs here to add
                    </h3>
                  </div>
                )}

                {pdfFiles.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-border rounded-2xl p-10 cursor-pointer hover:border-primary hover:bg-surface/50 transition-colors">
                    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <h3 className="mb-2 text-2xl font-bold text-foreground">Drag more files here</h3>
                    <p className="text-muted-foreground">or click to browse</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {/* Visual Thumbnails Grid - Preserved as requested */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
                      {pdfFiles.map((pdfObj, index) => {
                        const isDragging = activeDragIndex === index;
                        const isDragOver = activeDragOverIndex === index && activeDragIndex !== index;

                        return (
                          <div 
                            key={pdfObj.id} 
                            draggable
                            onDragStart={(e) => handleDragStart(e, index)}
                            onDragEnter={(e) => handleDragEnter(e, index)}
                            onDragOver={handleDragOver}
                            onDrop={handleDrop}
                            onDragEnd={handleDragEnd}
                            className={`group relative flex flex-col rounded-[16px] border bg-surface shadow-lg transition-all overflow-hidden cursor-grab active:cursor-grabbing
                              ${isDragging ? 'opacity-40 scale-95 border-dashed border-primary' : 'opacity-100 border-border hover:border-primary/50'}
                              ${isDragOver ? 'ring-2 ring-primary scale-105 z-10' : ''}
                            `}
                          >
                            <button 
                              onClick={(e) => { e.stopPropagation(); removeFile(index); }}
                              className="absolute right-2 top-2 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-background/80 text-muted-foreground hover:bg-danger hover:text-white transition-all border border-border opacity-0 group-hover:opacity-100"
                            >
                              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>

                            <div className="absolute left-2 top-2 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-surface text-foreground font-bold text-xs border border-border">
                              {index + 1}
                            </div>

                            <div className="relative aspect-[1/1.4] w-full bg-white border-b border-border overflow-hidden flex-shrink-0">
                              <embed
                                src={`${pdfObj.previewUrl}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
                                type="application/pdf"
                                className="absolute inset-0 h-full w-full object-cover pointer-events-none"
                              />
                              <div className="absolute inset-0 z-10 bg-transparent group-hover:bg-foreground/5 transition-colors"></div>
                            </div>

                            <div className="p-3 flex flex-col flex-1">
                              <h4 className="text-xs font-semibold text-foreground truncate" title={pdfObj.file.name}>{pdfObj.file.name}</h4>
                              <p className="text-[10px] text-muted-foreground mt-0.5">{(pdfObj.file.size / 1024 / 1024).toFixed(2)} MB</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-4 flex flex-col items-center justify-center border-2 border-dashed border-border rounded-[16px] py-6 cursor-pointer hover:border-primary hover:bg-surface/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <svg className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        <span className="font-semibold text-foreground">Drag more files here <span className="text-primary font-normal">or click to browse</span></span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 flex items-center justify-center gap-2 text-xs text-muted-foreground pt-6 border-t border-border">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                Your files are processed in your browser. No file is uploaded to any server.
              </div>
            </div>

            {/* Right Card: Merge Sidebar */}
            <div className="w-full lg:w-[380px] shrink-0">
              <div className="sticky top-8 bg-card border border-border rounded-[24px] p-6 lg:p-8 flex flex-col gap-8 shadow-xl">
                <div>
                  <h3 className="text-2xl font-bold text-foreground mb-2">Merge PDF</h3>
                  <p className="text-muted-foreground">{pdfFiles.length} files selected</p>
                </div>

                <div className="rounded-xl bg-surface p-5 border border-border flex gap-4 items-start">
                  <svg className="h-5 w-5 shrink-0 text-primary mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm font-medium text-foreground leading-relaxed">
                    Drag and drop to reorder files. You can preview each file before merging.
                  </p>
                </div>

                <div className="space-y-4">
                  <button
                    onClick={handleMerge}
                    disabled={isProcessing || pdfFiles.length < 2}
                    className="w-full flex items-center justify-center gap-3 rounded-[16px] bg-primary px-8 py-5 text-lg font-bold text-primary-foreground hover:bg-primary-hover transition-all shadow-lg shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-1 active:translate-y-0"
                  >
                    {isProcessing ? (
                      <>
                        <svg className="h-6 w-6 animate-spin" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Merging...
                      </>
                    ) : (
                      <>
                        Merge PDF
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-2 text-sm text-success bg-success/10 py-3 rounded-xl border border-success/20">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                    Safe & Secure
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-[24px] p-12 text-center shadow-2xl">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-success/10 text-success mb-6">
              <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            </div>
            <h2 className="text-4xl font-bold text-foreground mb-4">Merge Successful!</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10">
              Your files have been successfully combined into a single PDF document in the exact order you arranged them.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a 
                href={mergedUrl}
                download="merged_document.pdf"
                className="flex items-center gap-3 rounded-[16px] bg-primary px-8 py-4 text-lg font-bold text-primary-foreground hover:bg-primary-hover transition-all shadow-lg shadow-primary/25"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Download PDF
              </a>
              <button 
                onClick={reset}
                className="rounded-[16px] border border-border bg-surface px-8 py-4 text-lg font-bold text-foreground hover:bg-muted transition-colors"
              >
                Merge More Files
              </button>
            </div>
          </div>
        )}

        {/* Content & Sidebar Layout */}
        <div className="mt-12 flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Main Content (Left 75%) */}
          <div className="w-full lg:w-[75%] flex flex-col gap-12">
            
            {/* Advertisement (Commented out for AdSense Approval)
            <div className="flex flex-col">
              <h2 className="text-2xl font-bold text-foreground mb-4">Advertisement</h2>
              <div className="w-full border-2 border-dashed border-border rounded-[12px] bg-surface flex flex-col items-center justify-center text-muted-foreground p-8 text-center h-[200px] shadow-inner">
                <p className="font-bold text-lg text-foreground mb-1">728x90 / 970x250 Banner Space</p>
                <p className="text-xs max-w-sm">Optimized rectangular slot for primary ad network placement.</p>
              </div>
            </div>
            */}

            {/* How to Use */}
            <div className="bg-card border border-border rounded-[24px] p-10">
              <h2 className="text-2xl font-bold text-foreground mb-10">How to Use</h2>
              <div className="flex flex-col md:flex-row justify-between items-start gap-6 relative">
                <div className="hidden md:block absolute top-6 left-[10%] right-[10%] h-[2px] bg-gradient-to-r from-transparent via-border to-transparent"></div>
                {HOW_TO_USE.map((step, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center text-center relative z-10 w-full md:w-auto mb-8 md:mb-0">
                    <div className="h-12 w-12 rounded-full bg-primary text-primary-foreground font-bold text-lg flex items-center justify-center mb-4 shadow-lg shadow-primary/20">
                      {i + 1}
                    </div>
                    <h3 className="text-base font-bold text-foreground mb-2">{step.title}</h3>
                    <p className="text-sm text-muted-foreground max-w-[180px]">{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-6">
              {/* Features */}
              <div className="flex-1 bg-card border border-border rounded-[24px] p-10">
                <h2 className="text-2xl font-bold text-foreground mb-8">Features</h2>
                <div className="grid sm:grid-cols-2 gap-6">
                  {FEATURES.map((feature, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <svg className="h-5 w-5 shrink-0 text-success mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-foreground">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Promo Card */}
              <div className="lg:w-[400px] bg-gradient-to-br from-surface to-card border border-border rounded-[24px] p-10 relative overflow-hidden">
                <div className="absolute -top-12 -right-12 h-32 w-32 bg-primary opacity-10 rounded-full blur-2xl"></div>
                <div className="flex items-start gap-4 mb-6">
                  <div className="text-warning">
                    <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" /></svg>
                  </div>
                  <h3 className="text-xl font-bold text-foreground leading-tight">Why Choose Our<br/>Merge PDF Tool?</h3>
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed relative z-10">
                  Our tool is built with privacy and simplicity in mind. No complex steps, no hidden costs, just a fast and reliable way to merge your PDFs perfectly inside your browser.
                </p>
              </div>
            </div>

            {/* FAQs */}
            <div className="bg-card border border-border rounded-[24px] p-10">
              <h2 className="text-2xl font-bold text-foreground mb-8">Frequently Asked Questions</h2>
              <div className="flex flex-col gap-4">
                {FAQS.map((faq, i) => (
                  <details key={i} className="group border border-border bg-surface rounded-xl overflow-hidden [&_summary::-webkit-details-marker]:hidden">
                    <summary className="flex items-center justify-between cursor-pointer p-5 font-semibold text-foreground">
                      {faq.question}
                      <svg className="h-5 w-5 text-muted-foreground group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </summary>
                    <div className="p-5 pt-0 text-muted-foreground leading-relaxed border-t border-border mt-2">
                      {faq.answer}
                    </div>
                  </details>
                ))}
              </div>
            </div>

            {/* Deep Dive / SEO Content */}
            <div className="bg-surface border border-border rounded-[24px] p-10 mb-12">
              <h2 className="text-3xl font-bold text-foreground mb-6">The Ultimate Guide to Merging PDF Files</h2>
              <div className="prose prose-slate dark:prose-invert max-w-none text-muted-foreground leading-relaxed space-y-6">
                <p>
                  Managing documents in the digital age often requires combining multiple files into a single, cohesive document. Whether you are compiling monthly reports, assembling a portfolio, or sending important legal documents, merging PDF files ensures that your recipient receives everything in one easily readable package. Our Merge PDF tool is designed to make this process as seamless and secure as possible.
                </p>
                <h3 className="text-xl font-bold text-foreground mt-8 mb-4">Why Merge PDFs?</h3>
                <ul className="list-disc pl-6 space-y-2">
                  <li><strong>Organization:</strong> Keep related documents together. Instead of sending 10 different files, send one consolidated PDF.</li>
                  <li><strong>Professionalism:</strong> A single, well-organized document looks much more professional to clients and colleagues.</li>
                  <li><strong>Print Efficiency:</strong> Printing one merged document is much faster and less error-prone than printing multiple individual files.</li>
                  <li><strong>Archiving:</strong> Reduce digital clutter by grouping related receipts, invoices, or records into single archival files.</li>
                </ul>
                <h3 className="text-xl font-bold text-foreground mt-8 mb-4">Security and Privacy First</h3>
                <p>
                  Unlike many online PDF mergers that upload your sensitive documents to a remote server, our tool processes everything locally in your browser. This means your files never leave your computer. You get all the convenience of a cloud app with the security of a desktop application.
                </p>
              </div>
            </div>

          </div>

          {/* Sidebar (Right 25%) */}
          <div className="w-full lg:w-[25%] flex flex-col gap-6 sticky top-8">
            <h2 className="text-2xl font-bold text-foreground mb-0">Share & Related</h2>
            <ShareButton title="Merge PDF Tool" />
            
            <div className="flex flex-col gap-4 mt-2">
              <h3 className="text-sm font-bold text-foreground">More Tools</h3>
              {related.map((tool) => (
                <Link
                  key={tool.slug}
                  href={`/${tool.slug}`}
                  className="flex items-center gap-4 rounded-[16px] border border-border bg-card p-4 no-underline hover:border-primary/50 hover:bg-surface transition-colors shadow-sm group"
                >
                  <span className="text-2xl text-primary group-hover:scale-110 transition-transform origin-left">{tool.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-foreground truncate">
                      {tool.name}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
