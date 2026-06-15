"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function Base64ConverterPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const handleInputChange = (text: string) => {
    setInput(text);
    setError("");
    
    if (!text) {
      setOutput("");
      return;
    }

    try {
      if (mode === "encode") {
        // Handle utf-8 encoding safely
        setOutput(btoa(unescape(encodeURIComponent(text))));
      } else {
        // Handle utf-8 decoding safely
        setOutput(decodeURIComponent(escape(atob(text))));
      }
    } catch (e) {
      setError(mode === "encode" ? "Failed to encode text." : "Invalid Base64 string.");
      setOutput("");
    }
  };

  const handleModeChange = (newMode: "encode" | "decode") => {
    setMode(newMode);
    setInput(output);
    setError("");
    
    if (!output) return;

    try {
      if (newMode === "encode") {
        setOutput(btoa(unescape(encodeURIComponent(output))));
      } else {
        setOutput(decodeURIComponent(escape(atob(output))));
      }
    } catch (e) {
      setError(newMode === "encode" ? "Failed to encode text." : "Invalid Base64 string.");
      setOutput("");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    if (mode === "encode") {
      reader.onload = (ev) => {
        if (ev.target?.result) {
          const result = ev.target.result.toString();
          // Extract base64 part if it's a data URL
          const base64 = result.includes(",") ? result.split(",")[1] : result;
          setOutput(base64);
          setInput(`[File: ${file.name}]`);
        }
      };
      reader.readAsDataURL(file);
    } else {
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setInput(ev.target.result.toString());
          handleInputChange(ev.target.result.toString());
        }
      };
      reader.readAsText(file);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="Base64 Encoder / Decoder"
      description="Encode text to Base64 format or decode Base64 back into readable text instantly. Supports UTF-8 and file uploads."
      slug="base64-converter"
      howToUse={[
        "Select whether you want to Encode (text to Base64) or Decode (Base64 to text).",
        "Type or paste your content into the top box.",
        "The converted result will instantly appear in the bottom box.",
        "Use the File Upload button to encode files (like images) into Base64 strings.",
      ]}
      features={[
        "Real-time Base64 encoding and decoding",
        "Full UTF-8 support (emoji and special characters)",
        "File upload support for encoding images to Base64 data URIs",
        "Auto-detects invalid Base64 strings",
        "One-click copy to clipboard",
        "100% secure - runs locally in your browser",
      ]}
      faqs={[
        {
          question: "What is Base64?",
          answer:
            "Base64 is an encoding scheme that converts binary data into an ASCII string format. It is commonly used to embed image files directly into CSS or HTML, or to send data safely over text-based protocols like email.",
        },
        {
          question: "Is my data sent to a server?",
          answer:
            "No! All encoding and decoding happens locally in your web browser. We do not transmit or save any of your text or files.",
        },
        {
          question: "Can I encode an image?",
          answer:
            "Yes! Ensure you are in 'Encode' mode, then click the 'Upload File' button to select an image. The result will be a Base64 string that you can use in an <img> tag's src attribute.",
        },
      ]}
    >
      <div className="flex flex-col gap-4">
        {/* Mode Toggle */}
        <div className="flex justify-center">
          <div className="flex rounded-xl border border-border bg-surface p-1">
            <button
              onClick={() => handleModeChange("encode")}
              className={`rounded-lg px-6 py-2.5 text-sm font-medium transition-colors ${
                mode === "encode"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Encode to Base64
            </button>
            <button
              onClick={() => handleModeChange("decode")}
              className={`rounded-lg px-6 py-2.5 text-sm font-medium transition-colors ${
                mode === "decode"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Decode from Base64
            </button>
          </div>
        </div>

        {/* Input */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium text-foreground">
              Input {mode === "encode" ? "Text" : "Base64"}
            </label>
            <label className="cursor-pointer rounded-lg bg-muted px-3 py-1.5 text-xs font-medium text-foreground hover:bg-border">
              Upload File
              <input type="file" className="hidden" onChange={handleFileUpload} />
            </label>
          </div>
          <textarea
            value={input}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder={mode === "encode" ? "Enter text to encode..." : "Enter Base64 to decode..."}
            className={`min-h-[150px] w-full resize-y rounded-xl border bg-input p-4 font-mono text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 ${
              error ? "border-danger focus:border-danger" : "border-input-border focus:border-primary"
            }`}
          />
          {error && <p className="mt-1 text-xs text-danger">{error}</p>}
        </div>

        {/* Swap Button (Visual only, handled by mode change) */}
        <div className="flex justify-center py-2">
          <button
            onClick={() => handleModeChange(mode === "encode" ? "decode" : "encode")}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-muted-foreground transition-transform hover:bg-muted hover:text-foreground active:scale-95"
            title="Swap"
          >
            ↕️
          </button>
        </div>

        {/* Output */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium text-foreground">
              Output {mode === "encode" ? "Base64" : "Text"}
            </label>
            <button
              onClick={handleCopy}
              disabled={!output}
              className="rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20 disabled:opacity-50"
            >
              {copied ? "Copied!" : "Copy Output"}
            </button>
          </div>
          <textarea
            readOnly
            value={output}
            placeholder={mode === "encode" ? "Base64 string will appear here..." : "Decoded text will appear here..."}
            className="min-h-[150px] w-full resize-y rounded-xl border border-input-border bg-surface p-4 font-mono text-sm text-foreground focus:outline-none"
          />
        </div>
      </div>
    </ToolLayout>
  );
}
