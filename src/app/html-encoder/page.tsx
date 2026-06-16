"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function HtmlEncoderPage() {
  const [input, setInput] = useState<string>("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [isCopied, setIsCopied] = useState(false);

  const encodeHtml = (str: string) => {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  const decodeHtml = (str: string) => {
    return str
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, "\"")
      .replace(/&#39;/g, "'")
      // Catch-all for other basic entities if pasted
      .replace(/&nbsp;/g, " ");
  };

  const output = mode === "encode" ? encodeHtml(input) : decodeHtml(input);

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="HTML Encoder / Decoder"
      description="Instantly escape or unescape HTML entities. Protect your application from Cross-Site Scripting (XSS) by securely encoding dangerous characters."
      slug="html-encoder"
      howToUse={[
        "Step 1: Choose whether you want to 'Encode' or 'Decode' HTML.",
        "Step 2: Paste your code or text into the input box.",
        "Step 3: The tool will instantly process your text in the output box.",
        "Step 4: Click 'Copy Output' to copy the secure string to your clipboard.",
        "Step 5: Safely embed the encoded string into your database or web application."
      ]}
      features={[
        "100% Client-Side: Your code is never sent to a server",
        "Instant real-time encoding and decoding",
        "Safely escapes <, >, &, \", and ' to prevent XSS attacks",
        "One-click copy to clipboard",
        "Handles massive blocks of code instantly"
      ]}
      faqs={[
        {
          question: "Why do I need to encode HTML?",
          answer: "HTML encoding is the primary defense against Cross-Site Scripting (XSS) attacks. If you allow users to submit text (like a comment or profile bio), they could submit `<script>alert('hack')</script>`. Encoding it turns it into safe text: `&lt;script&gt;` that the browser will not execute.",
        },
        {
          question: "Which characters are escaped?",
          answer: "Our tool escapes the 5 most critical characters required for security: Ampersand (&), Less Than (<), Greater Than (>), Double Quote (\"), and Single Quote (').",
        },
        {
          question: "What is HTML Decoding?",
          answer: "Decoding is the exact opposite. If you have a string that looks like `&lt;div&gt;Hello&lt;/div&gt;` and you want to convert it back into raw, readable HTML `<div>Hello</div>`, you use the Decode mode.",
        },
        {
          question: "Is this secure for sensitive code?",
          answer: "Yes! Because the conversion happens entirely within your web browser using JavaScript, your code is completely private and never leaves your computer.",
        },
      ]}
    >
      <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full">
        
        {/* Toggle Mode */}
        <div className="flex justify-center mb-4">
          <div className="flex items-center bg-input p-1.5 rounded-2xl border border-border">
            <button 
              onClick={() => setMode("encode")}
              className={`px-8 py-3 text-sm font-bold rounded-xl transition-all ${mode === "encode" ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground hover:text-foreground"}`}
            >
              Encode HTML
            </button>
            <button 
              onClick={() => setMode("decode")}
              className={`px-8 py-3 text-sm font-bold rounded-xl transition-all ${mode === "decode" ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground hover:text-foreground"}`}
            >
              Decode HTML
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          
          {/* Input */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-foreground">
                Input {mode === "encode" ? "(Raw Code)" : "(Encoded Entities)"}
              </label>
              <button 
                onClick={() => setInput("")}
                className="text-xs font-semibold text-danger hover:underline"
              >
                Clear
              </button>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={mode === "encode" ? "<div>Hello World</div>" : "&lt;div&gt;Hello World&lt;/div&gt;"}
              className="w-full h-80 rounded-2xl border border-input-border bg-input px-4 py-4 font-mono text-sm text-foreground focus:border-primary focus:outline-none resize-none shadow-sm"
              spellCheck="false"
            />
          </div>

          {/* Output */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-primary">
                Output {mode === "encode" ? "(Encoded Entities)" : "(Raw Code)"}
              </label>
            </div>
            <div className="relative">
              <textarea
                value={output}
                readOnly
                placeholder="Result will appear here..."
                className="w-full h-80 rounded-2xl border border-primary/30 bg-primary/5 px-4 py-4 font-mono text-sm text-foreground focus:outline-none resize-none shadow-sm"
                spellCheck="false"
              />
              <div className="absolute bottom-4 right-4">
                <button 
                  onClick={handleCopy}
                  disabled={!output}
                  className="px-6 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary-hover active:scale-95 transition-all shadow-md disabled:opacity-50 disabled:active:scale-100 flex items-center gap-2"
                >
                  {isCopied ? (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                      Copied!
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                      Copy Output
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>
    </ToolLayout>
  );
}
