"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import ImageDropzone from "@/components/ImageDropzone";

export default function ImageToBase64Page() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [base64String, setBase64String] = useState<string>("");
  const [isDataUri, setIsDataUri] = useState(true);
  const [isCopied, setIsCopied] = useState(false);

  const handleFileSelect = (selectedFile: File) => {
    if (!selectedFile.type.startsWith("image/")) {
      alert("Please upload an image file.");
      return;
    }
    setFile(selectedFile);
    
    // For preview
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);

    // For Base64
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result?.toString() || "";
      setBase64String(result);
    };
    reader.readAsDataURL(selectedFile);
  };

  const getOutputString = () => {
    if (!base64String) return "";
    if (isDataUri) return base64String; // "data:image/png;base64,iVBORw0KGgo..."
    return base64String.split(",")[1]; // Just the raw base64 "iVBORw0KGgo..."
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getOutputString());
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const getHtmlSnippet = () => {
    if (!base64String) return "";
    return `<img src="${base64String}" alt="${file?.name || 'encoded image'}" />`;
  };

  const getCssSnippet = () => {
    if (!base64String) return "";
    return `background-image: url('${base64String}');`;
  };

  return (
    <ToolLayout
      title="Image to Base64 Converter"
      description="Convert any image into a Base64 encoded string. Perfect for developers looking to embed images directly into HTML or CSS."
      slug="image-to-base64"
      howToUse={[
        "Step 1: Drag and drop your image (JPG, PNG, SVG, WEBP) into the upload box.",
        "Step 2: The tool instantly reads the file and converts it into a Base64 string.",
        "Step 3: Toggle between 'Data URI format' (for web embedding) and 'Raw Base64'.",
        "Step 4: Copy the raw string, or use the pre-made HTML/CSS snippets provided.",
        "Step 5: Paste the code directly into your project files!"
      ]}
      features={[
        "100% Client-Side Encoding: Your images are never sent to a server",
        "Instantly generates HTML <img> and CSS background snippets",
        "Toggle between standard Data URI and Raw Base64 formats",
        "Supports SVG, WebP, GIF, PNG, and JPG",
        "Lightning fast processing, even for large images"
      ]}
      faqs={[
        {
          question: "What is Base64 image encoding?",
          answer: "Base64 encoding converts an image file's binary data into an ASCII string format. This allows you to embed the image directly into HTML, CSS, or JSON files without needing to host an external image file.",
        },
        {
          question: "When should I use Base64 instead of image URLs?",
          answer: "Base64 is great for very small icons or placeholder images, as it prevents the browser from making extra HTTP requests. However, it increases the file size of your HTML/CSS by roughly 30%, so it should not be used for large photographs.",
        },
        {
          question: "What is a Data URI?",
          answer: "A Data URI is a Base64 string prefixed with metadata (like 'data:image/png;base64,'). This prefix is required for browsers to understand what type of file is being decoded. Our tool generates this automatically.",
        },
        {
          question: "Is there a file size limit?",
          answer: "While our tool works entirely in your browser and has no hard limits, encoding very large images (over 5MB) will result in extremely long text strings that may freeze your browser when you attempt to copy them. We recommend using this tool for icons and small assets.",
        },
      ]}
    >
      <div className="flex flex-col gap-8 max-w-5xl mx-auto w-full">
        
        {!file && (
          <ImageDropzone 
            onFileSelect={handleFileSelect}
            title="Upload Image to Encode"
            subtitle="Drag and drop any image (SVG, PNG, JPG) here."
          />
        )}

        {file && previewUrl && base64String && (
          <div className="grid md:grid-cols-12 gap-8 animate-in fade-in duration-500">
            
            {/* Left Column: Preview & Stats */}
            <div className="md:col-span-4 flex flex-col gap-6">
              <div className="bg-surface p-4 rounded-3xl border border-border shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-foreground">Preview</h3>
                  <button 
                    onClick={() => {
                      setFile(null);
                      setPreviewUrl(null);
                      setBase64String("");
                    }}
                    className="text-xs font-semibold text-danger hover:underline"
                  >
                    Clear
                  </button>
                </div>
                
                <div className="aspect-square w-full rounded-2xl border-2 border-border overflow-hidden bg-checkerboard flex items-center justify-center bg-input p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={previewUrl} alt="Preview" className="max-w-full max-h-full object-contain" />
                </div>
                
                <div className="flex flex-col gap-2 bg-input p-3 rounded-xl border border-border text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Original Size:</span>
                    <span className="font-mono text-foreground font-bold">{(file.size / 1024).toFixed(1)} KB</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">String Length:</span>
                    <span className="font-mono text-primary font-bold">{getOutputString().length.toLocaleString()} chars</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Output */}
            <div className="md:col-span-8 flex flex-col gap-6">
              
              <div className="bg-surface p-6 rounded-3xl border border-border shadow-sm flex flex-col gap-4">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <h3 className="font-bold text-foreground flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
                    Base64 Output
                  </h3>
                  
                  <div className="flex items-center gap-2 bg-input p-1 rounded-xl border border-border">
                    <button 
                      onClick={() => setIsDataUri(true)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${isDataUri ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                      Data URI (Web)
                    </button>
                    <button 
                      onClick={() => setIsDataUri(false)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${!isDataUri ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                      Raw Base64
                    </button>
                  </div>
                </div>

                <div className="relative">
                  <textarea 
                    value={getOutputString()}
                    readOnly
                    className="w-full h-48 rounded-xl border border-input-border bg-input px-4 py-3 font-mono text-sm text-foreground focus:border-primary focus:outline-none resize-none break-all"
                  />
                  <div className="absolute bottom-4 right-4 flex gap-2">
                    <button 
                      onClick={handleCopy}
                      className="px-4 py-2 bg-primary/10 text-primary font-bold rounded-lg hover:bg-primary/20 active:scale-95 transition-all flex items-center gap-2 shadow-sm border border-primary/20 backdrop-blur-md"
                    >
                      {isCopied ? (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                          Copied!
                        </>
                      ) : (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                          Copy String
                        </>
                      )}
                    </button>
                  </div>
                </div>

              </div>

              {/* Snippets */}
              <div className="grid sm:grid-cols-2 gap-6">
                
                {/* HTML Snippet */}
                <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <h4 className="text-sm font-bold text-foreground">HTML Image Tag</h4>
                    <button 
                      onClick={() => navigator.clipboard.writeText(getHtmlSnippet())}
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      Copy
                    </button>
                  </div>
                  <div className="bg-input rounded-xl border border-input-border p-3 overflow-hidden">
                    <code className="text-xs text-muted-foreground font-mono break-all line-clamp-3">
                      {getHtmlSnippet()}
                    </code>
                  </div>
                </div>

                {/* CSS Snippet */}
                <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <h4 className="text-sm font-bold text-foreground">CSS Background</h4>
                    <button 
                      onClick={() => navigator.clipboard.writeText(getCssSnippet())}
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      Copy
                    </button>
                  </div>
                  <div className="bg-input rounded-xl border border-input-border p-3 overflow-hidden">
                    <code className="text-xs text-muted-foreground font-mono break-all line-clamp-3">
                      {getCssSnippet()}
                    </code>
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

      </div>
    </ToolLayout>
  );
}
