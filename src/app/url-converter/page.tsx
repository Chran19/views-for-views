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
        "Click the toggle buttons to select whether you want to 'Encode URL' or 'Decode URL'.",
        "Paste your unformatted URL (or raw parameters) into the top input box.",
        "The perfectly formatted percent-encoded string will instantly appear in the bottom box.",
        "If you see a 'Malformed URI sequence' error, check your input for invalid characters.",
        "Click the 'Swap' (↕️) button to instantly flip the input and output boxes.",
        "Click 'Copy Output' to save the sanitized URL to your clipboard.",
      ]}
      features={[
        "Instant, real-time URL encoding and decoding as you type",
        "Utilizes standard RFC 3986 percent-encoding rules via encodeURIComponent",
        "Flawlessly handles complex query parameters, spaces, and special symbols",
        "Auto-detects malformed or broken URI sequences to prevent server errors",
        "One-click swapping between encode and decode modes",
        "One-click copy to clipboard for developers",
        "100% secure client-side execution — your URLs never leave your browser",
      ]}
      faqs={[
        {
          question: "What is URL encoding?",
          answer:
            "URL encoding (officially known as percent-encoding) is a mechanism for converting characters that have special meaning or cannot be safely transmitted over the internet into a valid, globally accepted format.",
        },
        {
          question: "Why is my URL full of % signs?",
          answer:
            "This means the URL has been encoded. Because URLs can only be sent over the internet using the ASCII character-set, special characters are replaced with a '%' followed by their two-digit hexadecimal equivalent. For example, a space becomes '%20'.",
        },
        {
          question: "Why do I need to encode URLs?",
          answer:
            "If your URL contains spaces, foreign characters, or reserved symbols (like & or ? used in data transmission), it will break the link or confuse the server. Encoding ensures the web browser and server understand exactly where the link points.",
        },
        {
          question: "What does encodeURIComponent do?",
          answer:
            "This tool uses JavaScript's standard encodeURIComponent function, which escapes all characters except: A-Z a-z 0-9 - _ . ! ~ * ' ( ). This ensures that query string parameters (like ?name=John&Doe) are transmitted flawlessly without breaking the API.",
        },
        {
          question: "How do I fix a broken URL?",
          answer:
            "Often, broken URLs occur because they contain unencoded spaces or illegal symbols. Paste the broken URL into our 'Encode' tool to sanitize it, or paste a gibberish URL into the 'Decode' tool to read the underlying text.",
        },
        {
          question: "Does URL encoding change the actual data?",
          answer:
            "No, percent-encoding is a completely reversible transformation process. The server that receives the encoded URL will instantly decode it back to its original state before processing.",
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
