"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function JsonValidatorPage() {
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<"idle" | "valid" | "invalid">("idle");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const validateJson = () => {
    if (!input.trim()) {
      setStatus("idle");
      setMessage("");
      return;
    }

    try {
      const parsed = JSON.parse(input);
      // If valid, format it nicely
      setInput(JSON.stringify(parsed, null, 2));
      setStatus("valid");
      setMessage("Valid JSON");
    } catch (error: any) {
      setStatus("invalid");
      // Clean up the error message for better UX
      const errorMessage = error.message.replace("JSON.parse: ", "");
      setMessage(`Invalid JSON: ${errorMessage}`);
    }
  };

  const handleCopy = async () => {
    if (!input) return;
    await navigator.clipboard.writeText(input);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="JSON Validator"
      description="Instantly validate, format, and fix your JSON data. Catch syntax errors exactly where they happen. Works 100% locally for your privacy."
      slug="json-validator"
      howToUse={[
        "Paste your raw, minified, or broken JSON into the text box.",
        "Click the 'Validate JSON' button.",
        "If it is valid, a green success message will appear and your JSON will be beautifully formatted.",
        "If it is invalid, a red error message will tell you exactly what line or character is causing the problem.",
        "Click 'Copy' to grab the fixed, formatted JSON.",
      ]}
      features={[
        "Strict, standard-compliant JSON validation engine",
        "Pinpoints exact syntax errors (missing quotes, trailing commas, etc.)",
        "Automatically pretty-prints and formats valid JSON with 2-space indentation",
        "One-click copy to clipboard",
        "100% Client-side execution—your sensitive API payloads never leave your browser",
      ]}
      faqs={[
        {
          question: "What makes JSON invalid?",
          answer:
            "Common JSON errors include: using single quotes (') instead of double quotes (\"), forgetting to wrap property keys in quotes, leaving a trailing comma at the end of an array or object, or missing a closing bracket.",
        },
        {
          question: "Is this tool safe for sensitive API payloads?",
          answer:
            "Yes! Developer privacy is our top priority. We use native browser APIs (JSON.parse) to validate your data locally. Absolutely zero data is sent to a server.",
        },
        {
          question: "Can it format unreadable, minified JSON?",
          answer:
            "Yes. As soon as you click Validate on valid JSON, the tool will automatically un-minify it, adding proper line breaks and 2-space indentation to make it perfectly readable.",
        },
      ]}
    >
      <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full">
        {/* Status Alert */}
        {status === "valid" && (
          <div className="rounded-xl border border-success/20 bg-success/10 px-6 py-4 text-success font-medium flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            {message}
          </div>
        )}
        {status === "invalid" && (
          <div className="rounded-xl border border-danger/20 bg-danger/10 px-6 py-4 text-danger font-medium flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            {message}
          </div>
        )}

        {/* Input */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-foreground">JSON Data</label>
            <div className="flex gap-3">
              <button
                onClick={handleCopy}
                disabled={!input}
                className="text-xs font-medium text-primary hover:text-primary-hover disabled:opacity-50"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
              <button
                onClick={() => { setInput(""); setStatus("idle"); setMessage(""); }}
                className="text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                Clear
              </button>
            </div>
          </div>
          <textarea
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setStatus("idle");
            }}
            placeholder="{&#10;  &#34;paste&#34;: &#34;your JSON here...&#34;&#10;}"
            className={`min-h-[400px] w-full resize-y rounded-xl border bg-input p-4 font-mono text-sm leading-relaxed text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 whitespace-pre ${
              status === "invalid" ? "border-danger focus:border-danger" : 
              status === "valid" ? "border-success focus:border-success" : 
              "border-input-border focus:border-primary"
            }`}
          />
        </div>

        {/* Action */}
        <div className="flex justify-center">
          <button
            onClick={validateJson}
            className="w-full sm:w-auto min-w-[200px] rounded-xl bg-primary px-8 py-4 text-lg font-bold text-primary-foreground hover:bg-primary-hover active:scale-95 transition-transform shadow-sm"
          >
            Validate JSON
          </button>
        </div>
      </div>
    </ToolLayout>
  );
}
