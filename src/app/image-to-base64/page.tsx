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
    if (isDataUri) return base64String; 
    return base64String.split(",")[1];
  };

  const getTruncatedDisplayString = () => {
     const str = getOutputString();
     if (str.length < 1000) return str;
     return str.substring(0, 500) + "\n\n... [ " + (str.length - 1000).toLocaleString() + " characters hidden ] ...\n\n" + str.substring(str.length - 500);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getOutputString());
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownloadTxt = () => {
     const blob = new Blob([getOutputString()], { type: "text/plain" });
     const url = URL.createObjectURL(blob);
     const a = document.createElement("a");
     a.href = url;
     a.download = `${file?.name || 'image'}_base64.txt`;
     a.click();
     URL.revokeObjectURL(url);
  };

  const getHtmlSnippet = () => {
    if (!base64String) return "";
    return `<img src="${base64String}" alt="${file?.name || 'encoded image'}" />`;
  };

  const getCssSnippet = () => {
    if (!base64String) return "";
    return `background-image: url('${base64String}');`;
  };

  const getReactSnippet = () => {
    if (!base64String) return "";
    return `<img src="${base64String}" alt="${file?.name || 'encoded image'}" />`;
  };

  return (
    <ToolLayout
      title="Advanced Image to Base64"
      description="Convert any image into a Base64 encoded string safely. Features lag-free rendering, TXT file exports, and auto-generated code snippets for HTML, CSS, and React."
      slug="image-to-base64"
      howToUse={[
        "Step 1: Drag and drop your image (JPG, PNG, SVG, WEBP) into the upload box.",
        "Step 2: The tool instantly reads the file and converts it into a Base64 string without lagging.",
        "Step 3: Toggle between 'Data URI format' (for web embedding) and 'Raw Base64'.",
        "Step 4: Copy the full string, or download it as a TXT file if it's massive.",
        "Step 5: Use the pre-made HTML/CSS/React snippets to paste directly into your project!"
      ]}
      features={[
        "Lag-Free Architecture: Intelligently truncates the visual text field to prevent browser crashes on massive images, while keeping the full string ready to copy.",
        "TXT Export: Instantly download multi-megabyte Base64 strings as a text file for safe storage.",
        "Auto-Generated Snippets: Automatically writes HTML <img> tags, CSS Backgrounds, and React JSX for you.",
        "100% Client-Side Encoding: Your images are never sent to a server.",
        "Formats Galore: Perfectly supports standard formats, SVGs, WebP, and GIFs."
      ]}
      faqs={[
        {
          question: "What is Base64 image encoding?",
          answer: "Base64 encoding converts an image file's binary data into an ASCII string format. This allows you to embed the image directly into HTML, CSS, or JSON files without needing to host an external image file."
        },
        {
          question: "Why do you hide the middle of the string in the text box?",
          answer: "Base64 strings for large images can easily exceed millions of characters. Rendering that much text in an HTML textarea will completely freeze or crash your browser. We truncate the visual preview to keep things lightning fast, but the 'Copy' and 'Download' buttons will always give you the full 100% complete string."
        },
        {
          question: "When should I use Base64 instead of image URLs?",
          answer: "Base64 is great for very small icons or placeholder images, as it prevents the browser from making extra HTTP requests. However, it increases the file size of your HTML/CSS by roughly 30%, so it should not be used for large photographs."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full items-start">
        
        {!file && (
           <div className="w-full bg-card p-4 sm:p-8 rounded-3xl border border-border shadow-lg">
             <ImageDropzone 
               onFileSelect={handleFileSelect}
               title="Upload Image to Encode"
               subtitle="Drag and drop any image (SVG, PNG, JPG, WEBP) here."
             />
           </div>
        )}

        {file && previewUrl && base64String && (
          <div className="flex flex-col lg:flex-row gap-8 w-full animate-in zoom-in-95 duration-500">
            
            {/* Left Column: Preview & Stats */}
            <div className="flex flex-col gap-6 w-full lg:max-w-sm">
               <div className="flex flex-col rounded-3xl border border-border bg-card shadow-lg overflow-hidden">
                  <div className="bg-surface px-6 py-4 border-b border-border flex justify-between items-center">
                     <h3 className="font-black text-foreground">Visual Preview</h3>
                     <button 
                       onClick={() => { setFile(null); setPreviewUrl(null); setBase64String(""); }}
                       className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-danger bg-input px-3 py-1.5 rounded-lg border border-border transition-colors"
                     >
                       Clear Image
                     </button>
                  </div>
                  <div className="aspect-square w-full flex items-center justify-center bg-checkerboard p-4">
                     {/* eslint-disable-next-line @next/next/no-img-element */}
                     <img src={previewUrl} alt="Preview" className="max-w-full max-h-full object-contain drop-shadow-xl rounded" />
                  </div>
               </div>

               <div className="bg-primary/10 border border-primary/20 rounded-3xl p-6 flex flex-col gap-4 text-center shadow-sm">
                  <div className="flex flex-col">
                     <span className="text-[10px] font-bold uppercase tracking-widest text-primary/80 mb-1">String Length</span>
                     <span className="text-4xl font-black text-primary">{getOutputString().length.toLocaleString()}</span>
                     <span className="text-xs font-bold text-primary/60 mt-1">Characters</span>
                  </div>
                  <div className="h-[1px] w-full bg-primary/20 my-1"></div>
                  <div className="flex justify-between items-center text-sm font-bold text-primary/80 px-2">
                     <span>Original File:</span>
                     <span>{(file.size / 1024).toFixed(1)} KB</span>
                  </div>
               </div>
            </div>

            {/* Right Column: Output */}
            <div className="flex flex-col gap-6 flex-1 w-full">
               
               <div className="flex flex-col rounded-3xl border border-border bg-card shadow-lg overflow-hidden min-h-[300px]">
                  <div className="bg-surface px-6 py-4 border-b border-border flex justify-between items-center">
                     <h3 className="font-black text-foreground flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
                        Base64 Output Engine
                     </h3>
                     <div className="flex bg-input rounded-lg border border-border overflow-hidden">
                        <button 
                          onClick={() => setIsDataUri(true)}
                          className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors ${isDataUri ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-surface'}`}
                        >
                          Data URI
                        </button>
                        <button 
                          onClick={() => setIsDataUri(false)}
                          className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors ${!isDataUri ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-surface'}`}
                        >
                          Raw Text
                        </button>
                     </div>
                  </div>
                  
                  <div className="p-6 relative">
                     <textarea 
                       value={getTruncatedDisplayString()}
                       readOnly
                       className="w-full h-[250px] rounded-xl border border-input-border bg-input px-4 py-4 font-mono text-sm text-muted-foreground focus:border-primary focus:outline-none resize-none break-all"
                     />
                     <div className="absolute bottom-10 right-10 flex gap-3">
                        <button 
                          onClick={handleDownloadTxt}
                          className="px-4 py-3 bg-surface hover:bg-muted text-foreground font-bold uppercase tracking-wider text-xs rounded-xl transition-all shadow-sm border border-border flex items-center gap-2"
                        >
                           <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                           Download .txt
                        </button>
                        <button 
                          onClick={handleCopy}
                          className="px-6 py-3 bg-primary text-primary-foreground font-black uppercase tracking-widest rounded-xl hover:bg-primary-hover active:scale-95 transition-all shadow-lg flex items-center gap-2"
                        >
                          {isCopied ? "Copied Full String!" : "Copy Full String"}
                        </button>
                     </div>
                  </div>
               </div>

               {/* Developer Snippets */}
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  
                  {/* HTML */}
                  <div className="bg-card p-5 rounded-3xl border border-border shadow-sm flex flex-col gap-3 group hover:border-primary/50 transition-colors">
                     <div className="flex justify-between items-center">
                        <h4 className="text-xs font-black uppercase tracking-widest text-foreground">HTML</h4>
                        <button 
                           onClick={() => navigator.clipboard.writeText(getHtmlSnippet())}
                           className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-1 rounded hover:bg-primary hover:text-primary-foreground transition-colors"
                        >
                           COPY
                        </button>
                     </div>
                     <div className="bg-input rounded-xl border border-input-border p-3 overflow-hidden h-24 relative">
                        <code className="text-[10px] text-muted-foreground font-mono break-all">
                           {getHtmlSnippet().substring(0, 150)}...
                        </code>
                        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-input to-transparent pointer-events-none"></div>
                     </div>
                  </div>

                  {/* CSS */}
                  <div className="bg-card p-5 rounded-3xl border border-border shadow-sm flex flex-col gap-3 group hover:border-primary/50 transition-colors">
                     <div className="flex justify-between items-center">
                        <h4 className="text-xs font-black uppercase tracking-widest text-foreground">CSS</h4>
                        <button 
                           onClick={() => navigator.clipboard.writeText(getCssSnippet())}
                           className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-1 rounded hover:bg-primary hover:text-primary-foreground transition-colors"
                        >
                           COPY
                        </button>
                     </div>
                     <div className="bg-input rounded-xl border border-input-border p-3 overflow-hidden h-24 relative">
                        <code className="text-[10px] text-muted-foreground font-mono break-all">
                           {getCssSnippet().substring(0, 150)}...
                        </code>
                        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-input to-transparent pointer-events-none"></div>
                     </div>
                  </div>

                  {/* React/JSX */}
                  <div className="bg-card p-5 rounded-3xl border border-border shadow-sm flex flex-col gap-3 group hover:border-primary/50 transition-colors">
                     <div className="flex justify-between items-center">
                        <h4 className="text-xs font-black uppercase tracking-widest text-foreground">React / JSX</h4>
                        <button 
                           onClick={() => navigator.clipboard.writeText(getReactSnippet())}
                           className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-1 rounded hover:bg-primary hover:text-primary-foreground transition-colors"
                        >
                           COPY
                        </button>
                     </div>
                     <div className="bg-input rounded-xl border border-input-border p-3 overflow-hidden h-24 relative">
                        <code className="text-[10px] text-muted-foreground font-mono break-all">
                           {getReactSnippet().substring(0, 150)}...
                        </code>
                        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-input to-transparent pointer-events-none"></div>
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
