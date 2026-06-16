"use client";

import { useState, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";
import CryptoJS from "crypto-js";

export default function HashGeneratorPage() {
  const [input, setInput] = useState("");
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const hashes = useMemo(() => {
    if (!input) return null;
    return {
      MD5: CryptoJS.MD5(input).toString(),
      SHA1: CryptoJS.SHA1(input).toString(),
      SHA256: CryptoJS.SHA256(input).toString(),
      SHA512: CryptoJS.SHA512(input).toString(),
    };
  }, [input]);

  const handleCopy = async (hashValue: string, algoName: string) => {
    await navigator.clipboard.writeText(hashValue);
    setCopiedHash(algoName);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  return (
    <ToolLayout
      title="Hash Generator"
      description="Instantly generate cryptographic hashes from your text. Supports MD5, SHA-1, SHA-256, and SHA-512. Runs entirely in your browser for complete privacy."
      slug="hash-generator"
      howToUse={[
        "Step 1: Type or paste your plain text, string, or password into the 'Input Text' box.",
        "Step 2: As you type, our engine instantly calculates the cryptographic hashes in real-time.",
        "Step 3: Scroll down to view the generated MD5, SHA-1, SHA-256, and SHA-512 hashes.",
        "Step 4: Click the blue 'Copy' button next to the specific hash algorithm you need to use in your code.",
        "Step 5: Click the 'Clear' button in the top right to instantly wipe your input and start over securely."
      ]}
      features={[
        "Instant, real-time hash generation that calculates as you type without clicking submit",
        "Supports the 4 most common cryptographic algorithms: MD5, SHA-1, SHA-256, SHA-512",
        "Secure one-click copy functionality for easy integration into your database or source code",
        "100% Client-side processing—your sensitive passwords and secret keys never leave your device",
        "Zero server dependencies: works completely offline once the page has loaded",
        "Mobile-optimized responsive design with easily selectable text fields",
      ]}
      faqs={[
        {
          question: "What is a cryptographic hash function?",
          answer:
            "A hash function is a mathematical algorithm that converts an input string of any length into a fixed-length string of characters. It acts as a unique, irreversible digital fingerprint for that specific data.",
        },
        {
          question: "Can a hash be decrypted back into plain text?",
          answer:
            "No. Hashing is a 'one-way' function. Unlike encryption, which can be decrypted if you have a secret key, a hash cannot be mathematically reversed. This makes it the global standard for securely storing user passwords.",
        },
        {
          question: "Is MD5 still safe to use?",
          answer:
            "For cryptography and password storage, no. MD5 is considered mathematically broken because of 'collisions' (where two different inputs can produce the same hash). However, MD5 is still perfectly fine and widely used for checking file integrity (checksums).",
        },
        {
          question: "Is it safe to type my real password here?",
          answer:
            "Yes! Developer privacy is our priority. This tool uses a local JavaScript cryptography library (`crypto-js`) to compute the hash entirely within your browser's memory. Absolutely nothing you type is ever sent over the internet or saved to our servers.",
        },
        {
          question: "What is SHA-256?",
          answer:
            "SHA-256 (Secure Hash Algorithm 256-bit) is a highly secure hashing algorithm created by the NSA. It is currently the industry standard for SSL certificates, blockchain technology (like Bitcoin), and secure password hashing.",
        },
        {
          question: "Why do my hashes look different than other sites?",
          answer:
            "Our tool outputs hashes in standard lowercase hexadecimal format, which is the standard for almost all programming languages (PHP, Python, Node.js). If another site looks different, they might be outputting in Base64 encoding instead.",
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full">
        {/* Input */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-foreground">Input Text</label>
            <button
              onClick={() => setInput("")}
              className="text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              Clear
            </button>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your text or password here..."
            className="min-h-[150px] w-full resize-y rounded-xl border border-input-border bg-input p-4 font-mono text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {/* Output Hashes */}
        <div className="flex flex-col gap-4">
          <label className="text-sm font-medium text-foreground">Generated Hashes</label>
          
          <div className="grid gap-4">
            {(["MD5", "SHA1", "SHA256", "SHA512"] as const).map((algo) => {
              const hashValue = hashes ? hashes[algo] : "";
              return (
                <div key={algo} className="flex flex-col sm:flex-row gap-3 rounded-xl border border-border bg-surface p-4">
                  <div className="flex w-full sm:w-24 shrink-0 items-center">
                    <span className="font-bold text-foreground">{algo}</span>
                  </div>
                  <div className="flex-1 relative">
                    <input
                      readOnly
                      value={hashValue}
                      placeholder={`${algo} hash will appear here...`}
                      className="w-full rounded-lg border border-input-border bg-input px-3 py-2 font-mono text-sm text-foreground focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={() => handleCopy(hashValue, algo)}
                    disabled={!hashValue}
                    className="shrink-0 rounded-lg bg-primary/10 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/20 disabled:opacity-50 transition-colors"
                  >
                    {copiedHash === algo ? "Copied!" : "Copy"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
