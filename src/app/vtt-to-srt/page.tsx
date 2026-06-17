"use client";

import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import ToolLayout from "@/components/ToolLayout";

export default function VttToSrtTool() {
  const [file, setFile] = useState<File | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setOutputUrl(null);
      setError(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/vtt": [".vtt"],
      "text/plain": [".txt"] // Sometimes VTT files have .txt extension
    },
    maxFiles: 1,
  });

  const convertVttToSrt = (vttText: string): string => {
    let srtText = vttText;
    
    // Remove WEBVTT header and any comments
    srtText = srtText.replace(/^WEBVTT.*\r?\n/m, '');
    srtText = srtText.replace(/^NOTE.*\r?\n/gm, '');

    // Convert timestamps (00:00:00.000 -> 00:00:00,000)
    // VTT uses dot for milliseconds, SRT uses comma
    srtText = srtText.replace(/(\d{2}:\d{2}:\d{2})\.(\d{3})/g, '$1,$2');
    
    // Some VTT files have hours omitted (00:00.000). SRT requires hours.
    srtText = srtText.replace(/(^|\s)(\d{2}:\d{2},\d{3})/g, (match, p1, p2) => {
      return `${p1}00:${p2}`;
    });

    // Remove VTT cue styling/positioning (e.g., align:center position:50%)
    srtText = srtText.replace(/(--> \d{2}:\d{2}:\d{2},\d{3}).*/g, '$1');

    // Add sequence numbers if they are missing
    const blocks = srtText.trim().split(/\n\s*\n/);
    const numberedBlocks = blocks.map((block, index) => {
      // If the block already starts with a number, assume it's the sequence number
      if (/^\d+\r?\n/.test(block)) {
        return block;
      }
      return `${index + 1}\n${block}`;
    });

    return numberedBlocks.join('\n\n');
  };

  const handleConvert = async () => {
    if (!file) return;
    
    try {
      const text = await file.text();
      
      // Basic validation
      if (!text.includes('WEBVTT') && !text.includes('-->')) {
        setError("This does not appear to be a valid WebVTT file.");
        return;
      }

      const srtContent = convertVttToSrt(text);
      
      const blob = new Blob([srtContent], { type: 'text/srt;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      setOutputUrl(url);
    } catch (err) {
      console.error(err);
      setError("Failed to read the file. Please try again.");
    }
  };

  const reset = () => {
    if (outputUrl) URL.revokeObjectURL(outputUrl);
    setFile(null);
    setOutputUrl(null);
    setError(null);
  };

  return (
    <ToolLayout
      title="VTT to SRT Converter"
      description="Convert WebVTT subtitle files (.vtt) to standard SubRip (.srt) format instantly in your browser."
      slug="vtt-to-srt"
      howToUse={[
        "Drag and drop your .vtt subtitle file into the upload box.",
        "Click the 'Convert to SRT' button.",
        "Download your converted .srt file immediately."
      ]}
      features={[
        "100% Free and works instantly",
        "No server uploads — your files never leave your device",
        "Automatically fixes timestamp formatting (dots to commas)",
        "Adds missing sequence numbers required by SRT"
      ]}
      faqs={[
        {
          question: "What is the difference between VTT and SRT?",
          answer: "SRT (SubRip Text) is the most widely supported basic subtitle format. VTT (WebVTT) is a modern format built for HTML5 video that supports extra styling and positioning. Many legacy video players only support SRT."
        },
        {
          question: "Will my subtitle timings change?",
          answer: "No, the timings remain exactly the same. Only the formatting of the timestamps and the structure of the file are adapted to meet SRT standards."
        },
        {
          question: "Are my subtitle files safe?",
          answer: "Yes. The conversion happens entirely locally in your browser using JavaScript. No files are uploaded to our servers."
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
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <h3 className="mb-2 text-xl font-semibold text-foreground">
              {isDragActive ? "Drop VTT file here" : "Select VTT File"}
            </h3>
            <p className="text-sm text-muted-foreground">
              or drag and drop your .vtt file here
            </p>
          </div>
        )}

        {file && !outputUrl && (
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
                  <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(2)} KB</p>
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
              Convert to SRT
            </button>
          </div>
        )}

        {outputUrl && (
          <div className="rounded-xl border border-border bg-surface p-8 text-center space-y-6 shadow-sm border-success/30">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h4 className="text-xl font-bold text-foreground">Conversion Successful!</h4>
              <p className="text-sm text-muted-foreground mt-2">Your WebVTT file has been converted to SubRip format.</p>
            </div>
            <div className="flex gap-3 justify-center">
              <a 
                href={outputUrl}
                download={file?.name.replace('.vtt', '.srt') || 'subtitle.srt'}
                className="rounded-xl bg-success px-6 py-2.5 font-medium text-white shadow-sm shadow-success/20 hover:bg-success/90 transition-colors flex items-center gap-2 no-underline"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download SRT
              </a>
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
