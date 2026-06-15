"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function UrlConverterPage() {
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
        setOutput(encodeURIComponent(text));
      } else {
        setOutput(decodeURIComponent(text));
      }
    } catch (e) {
      setError(mode === "encode" ? "Failed to encode URL." : "Malformed URI sequence.");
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
        setOutput(encodeURIComponent(output));
      } else {
        setOutput(decodeURIComponent(output));
      }
    } catch (e) {
      setError(newMode === "encode" ? "Failed to encode URL." : "Malformed URI sequence.");
      setOutput("");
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
      title="URL Encoder / Decoder"
      description="Safely encode URLs with percent-encoding or decode URL strings into readable text instantly online."
      slug="url-converter"
      howToUse={[
        "Select whether you want to Encode or Decode.",
        "Paste your URL or text into the top input box.",
        "The converted URL string will instantly appear in the bottom box.",
        "Click 'Copy Output' to save the result to your clipboard.",
      ]}
      features={[
        "Real-time URL encoding and decoding",
        "Uses standard percent-encoding (RFC 3986)",
        "Handles complex query parameters and special characters",
        "Auto-detects malformed URI sequences",
        "One-click copy to clipboard",
        "100% secure - runs locally in your browser",
      ]}
      faqs={[
        {
          question: "What is URL Encoding?",
          answer:
            "URL encoding (or percent-encoding) converts characters that have special meaning in URLs into a valid format. For example, a space becomes '%20' and a question mark becomes '%3F'.",
        },
        {
          question: "Why do I need to encode URLs?",
          answer:
            "URLs can only be sent over the Internet using the ASCII character-set. If your URL contains spaces or special characters, it must be encoded so the web browser and server can understand it correctly.",
        },
        {
          question: "What does encodeURIComponent do?",
          answer:
            "This tool uses the standard encodeURIComponent function, which escapes all characters except: A-Z a-z 0-9 - _ . ! ~ * ' ( ). This makes it perfect for encoding query string parameters.",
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
              Encode URL
            </button>
            <button
              onClick={() => handleModeChange("decode")}
              className={`rounded-lg px-6 py-2.5 text-sm font-medium transition-colors ${
                mode === "decode"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Decode URL
            </button>
          </div>
        </div>

        {/* Input */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium text-foreground">
              Input {mode === "encode" ? "Text" : "Encoded URL"}
            </label>
          </div>
          <textarea
            value={input}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder={mode === "encode" ? "Enter text or parameters to encode..." : "Enter encoded URL to decode..."}
            className={`min-h-[150px] w-full resize-y rounded-xl border bg-input p-4 font-mono text-sm break-all text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 ${
              error ? "border-danger focus:border-danger" : "border-input-border focus:border-primary"
            }`}
          />
          {error && <p className="mt-1 text-xs text-danger">{error}</p>}
        </div>

        {/* Swap Button */}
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
              Output {mode === "encode" ? "Encoded URL" : "Text"}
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
            placeholder={mode === "encode" ? "Encoded string will appear here..." : "Decoded text will appear here..."}
            className="min-h-[150px] w-full resize-y rounded-xl border border-input-border bg-surface p-4 font-mono break-all text-sm text-foreground focus:outline-none"
          />
        </div>
      </div>
    </ToolLayout>
  );
}
