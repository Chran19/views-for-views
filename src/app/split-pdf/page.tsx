"use client";

import React, { useState, useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { PDFDocument } from "pdf-lib";
import Link from "next/link";
import { getRelatedTools } from "@/lib/tools";
import ShareButton from "@/components/ShareButton";

interface PDFObj {
  file: File;
  previewUrl: string;
}

const HOW_TO_USE = [
  { title: "Upload File", desc: "Drag and drop your PDF file into the upload area.", icon: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" },
  { title: "Preview", desc: "View your document to identify pages.", icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" },
  { title: "Set Range", desc: "Enter the starting and ending page to extract.", icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" },
  { title: "Extract", desc: "Click the 'Extract Pages' button.", icon: "M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" },
  { title: "Download", desc: "Download your new split PDF file instantly.", icon: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" }
];

const FEATURES = [
  "100% free and unlimited",
  "Processes entirely in your browser (no server uploads)",
  "Visual PDF preview for precise extraction",
  "Preserves original PDF quality and formatting"
];

const FAQS = [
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
];

export default function SplitPDFTool() {
  const [pdfObj, setPdfObj] = useState<PDFObj | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [splitUrl, setSplitUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  
  const [startPage, setStartPage] = useState<number>(1);
  const [endPage, setEndPage] = useState<number>(1);

  const related = getRelatedTools('split-pdf', 4);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      if (pdfObj) URL.revokeObjectURL(pdfObj.previewUrl);
      if (splitUrl) URL.revokeObjectURL(splitUrl);
    };
  }, [pdfObj, splitUrl]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const f = acceptedFiles[0];
      const newPdfObj = {
        file: f,
        previewUrl: URL.createObjectURL(f)
      };
      
      setPdfObj(newPdfObj);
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
        URL.revokeObjectURL(newPdfObj.previewUrl);
        setPdfObj(null);
      }
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
    },
    maxFiles: 1,
    noClick: !!pdfObj,
  });

  const handleSplit = async () => {
    if (!pdfObj) return;
    
    if (startPage < 1 || startPage > pageCount || endPage < startPage || endPage > pageCount) {
      setError(`Please select a valid range between 1 and ${pageCount}.`);
      return;
    }

    setIsProcessing(true);
    setError(null);
    
    try {
      const fileBuffer = await pdfObj.file.arrayBuffer();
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
    if (pdfObj) URL.revokeObjectURL(pdfObj.previewUrl);
    setPdfObj(null);
    setIsProcessing(false);
    setSplitUrl(null);
    setError(null);
    setPageCount(0);
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/30">
      <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8 flex flex-col gap-8">
        
        {/* Breadcrumb */}
        <nav className="text-sm text-muted-foreground font-medium" aria-label="Breadcrumb">
          <ol className="flex items-center gap-2 list-none p-0 m-0">
            <li><Link href="/" className="hover:text-primary transition-colors">Home</Link></li>
            <li>/</li>
            <li className="text-foreground">Split PDF</li>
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
        {!splitUrl ? (
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Left Card: Upload & Preview */}
            <div className="flex-1 bg-card border border-border rounded-[24px] p-6 lg:p-8 flex flex-col min-h-[500px]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-foreground">Upload & Preview</h2>
                  <p className="text-sm text-muted-foreground mt-1">Select the PDF document you want to split</p>
                </div>
              </div>

              <div 
                {...getRootProps()} 
                className={`flex-1 relative transition-all outline-none flex flex-col`}
              >
                {!pdfObj && <input {...getInputProps()} />}

                {isDragActive && !pdfObj && (
                  <div className="absolute inset-0 z-50 rounded-2xl bg-primary/20 backdrop-blur-sm border-2 border-primary border-dashed flex items-center justify-center pointer-events-none">
                    <h3 className="text-2xl font-bold text-primary px-8 py-4 bg-card/90 rounded-full shadow-2xl">
                      Drop PDF here
                    </h3>
                  </div>
                )}

                {!pdfObj ? (
                  <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-border rounded-2xl p-10 cursor-pointer hover:border-primary hover:bg-surface/50 transition-colors">
                    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <h3 className="mb-2 text-2xl font-bold text-foreground">Drag your PDF here</h3>
                    <p className="text-muted-foreground">or click to browse</p>
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center bg-surface border border-border rounded-[16px] overflow-hidden p-6">
                    <div className="relative aspect-[1/1.4] w-full max-w-sm bg-white border border-border shadow-2xl overflow-hidden rounded-lg mx-auto">
                      <embed
                        src={`${pdfObj.previewUrl}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
                        type="application/pdf"
                        className="absolute inset-0 h-full w-full object-cover pointer-events-none"
                      />
                      <div className="absolute inset-0 z-10 bg-transparent"></div>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 flex items-center justify-center gap-2 text-xs text-muted-foreground pt-6 border-t border-border">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                Your files are processed in your browser. No file is uploaded to any server.
              </div>
            </div>

            {/* Right Card: Split Sidebar */}
            <div className="w-full lg:w-[380px] shrink-0">
              <div className="sticky top-8 bg-card border border-border rounded-[24px] p-6 lg:p-8 flex flex-col gap-8 shadow-xl">
                <div>
                  <h3 className="text-2xl font-bold text-foreground mb-2">Split PDF</h3>
                  <p className="text-muted-foreground">
                    {pdfObj ? (
                      <span className="flex items-center gap-2 truncate" title={pdfObj.file.name}>
                        <svg className="h-4 w-4 shrink-0 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        <span className="truncate">{pdfObj.file.name}</span>
                      </span>
                    ) : "No file selected"}
                  </p>
                </div>

                {pdfObj ? (
                  <>
                    <div className="rounded-xl bg-surface p-5 border border-border flex flex-col gap-4">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Total Pages</span>
                        <span className="text-foreground font-bold">{pageCount}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm border-t border-border pt-3">
                        <span className="text-muted-foreground">File Size</span>
                        <span className="text-foreground font-bold">{(pdfObj.file.size / 1024 / 1024).toFixed(2)} MB</span>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-sm font-semibold text-foreground">Extract Page Range</h4>
                      
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <label className="block text-xs font-medium text-muted-foreground mb-1.5 uppercase tracking-wider">From</label>
                          <input 
                            type="number" 
                            min="1" 
                            max={pageCount}
                            value={startPage}
                            onChange={(e) => setStartPage(Number(e.target.value))}
                            className="w-full rounded-xl border border-input bg-input px-4 py-3 text-sm font-bold text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-shadow text-center"
                          />
                        </div>
                        <div className="mt-6 text-muted-foreground font-bold">—</div>
                        <div className="flex-1">
                          <label className="block text-xs font-medium text-muted-foreground mb-1.5 uppercase tracking-wider">To</label>
                          <input 
                            type="number" 
                            min={startPage} 
                            max={pageCount}
                            value={endPage}
                            onChange={(e) => setEndPage(Number(e.target.value))}
                            className="w-full rounded-xl border border-input bg-input px-4 py-3 text-sm font-bold text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-shadow text-center"
                          />
                        </div>
                      </div>
                      
                      <div className="mt-4 flex items-center justify-center gap-2 text-sm text-primary bg-primary/10 py-3 rounded-xl border border-primary/20">
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        Extracting <strong>{(endPage - startPage) + 1}</strong> page(s)
                      </div>
                    </div>

                    <div className="space-y-4 mt-auto">
                      <button
                        onClick={handleSplit}
                        disabled={isProcessing || startPage < 1 || endPage > pageCount || endPage < startPage}
                        className="w-full flex items-center justify-center gap-3 rounded-[16px] bg-primary px-8 py-5 text-lg font-bold text-primary-foreground hover:bg-primary-hover transition-all shadow-lg shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-1 active:translate-y-0"
                      >
                        {isProcessing ? (
                          <>
                            <svg className="h-6 w-6 animate-spin" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Extracting...
                          </>
                        ) : (
                          <>
                            Extract Pages
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                            </svg>
                          </>
                        )}
                      </button>
                      <button
                        onClick={reset}
                        className="w-full flex items-center justify-center gap-3 rounded-[16px] border border-border bg-surface px-8 py-4 text-sm font-bold text-foreground hover:bg-muted transition-colors"
                      >
                        Remove & Start Over
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="rounded-xl bg-surface p-6 border border-border flex flex-col items-center justify-center text-center gap-3 min-h-[200px]">
                    <svg className="h-8 w-8 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    <p className="text-sm text-muted-foreground">Please upload a PDF document on the left to begin.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-[24px] p-12 text-center shadow-2xl">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-success/10 text-success mb-6">
              <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            </div>
            <h2 className="text-4xl font-bold text-foreground mb-4">Extraction Successful!</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10">
              Your selected pages ({startPage} to {endPage}) have been extracted into a new PDF document.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a 
                href={splitUrl}
                download={`extracted_pages_${startPage}-${endPage}.pdf`}
                className="flex items-center gap-3 rounded-[16px] bg-primary px-8 py-4 text-lg font-bold text-primary-foreground hover:bg-primary-hover transition-all shadow-lg shadow-primary/25"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Download PDF
              </a>
              <button 
                onClick={reset}
                className="rounded-[16px] border border-border bg-surface px-8 py-4 text-lg font-bold text-foreground hover:bg-muted transition-colors"
              >
                Extract More Pages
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
                  <h3 className="text-xl font-bold text-foreground leading-tight">Why Choose Our<br/>Split PDF Tool?</h3>
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed relative z-10">
                  Instantly extract exactly the pages you need. No hidden costs, no server uploads, fully secure, and processes directly inside your web browser.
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
              <h2 className="text-3xl font-bold text-foreground mb-6">Everything You Need to Know About Splitting PDFs</h2>
              <div className="prose prose-slate dark:prose-invert max-w-none text-muted-foreground leading-relaxed space-y-6">
                <p>
                  PDF documents are the universal standard for sharing information, but sometimes a file contains more information than you need to send. Whether you are dealing with a massive 500-page ebook and only need a single chapter, or a monthly financial report where you only need the summary, extracting specific pages is a vital task. Our Split PDF tool is engineered to extract those exact pages in seconds without compromising quality.
                </p>
                <h3 className="text-xl font-bold text-foreground mt-8 mb-4">Common Use Cases for Splitting PDFs</h3>
                <ul className="list-disc pl-6 space-y-2">
                  <li><strong>Extracting Chapters:</strong> Pull a specific chapter out of a textbook or manual to share with your study group or team.</li>
                  <li><strong>Removing Confidential Data:</strong> If a report contains sensitive appendices, you can extract only the non-sensitive pages to share externally.</li>
                  <li><strong>File Size Reduction:</strong> Large PDFs can be impossible to email. Splitting a document into smaller chunks or extracting only the relevant pages dramatically reduces file size.</li>
                  <li><strong>Document Preparation:</strong> Extract specific invoices or receipts from a bulk scan file for your accounting records.</li>
                </ul>
                <h3 className="text-xl font-bold text-foreground mt-8 mb-4">100% Browser-Based Processing</h3>
                <p>
                  To ensure your data remains strictly confidential, our Split PDF tool utilizes advanced WebAssembly technology to process your document directly on your device. We do not upload your files to our servers, meaning there is zero risk of data interception or unauthorized access.
                </p>
              </div>
            </div>

          </div>

          {/* Sidebar (Right 25%) */}
          <div className="w-full lg:w-[25%] flex flex-col gap-6 sticky top-8">
            <h2 className="text-2xl font-bold text-foreground mb-0">Share & Related</h2>
            <ShareButton title="Split PDF Tool" />
            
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
