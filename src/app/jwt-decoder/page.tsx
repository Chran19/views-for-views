"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

interface DecodedJWT {
  header: any;
  payload: any;
  signature: string;
  error?: string;
}

export default function JwtDecoderPage() {
  const [token, setToken] = useState<string>("");
  const [decoded, setDecoded] = useState<DecodedJWT | null>(null);

  // Helper to safely decode URL-safe base64 strings
  const safeB64Decode = (str: string) => {
    try {
      // Pad string with '=' to make its length a multiple of 4
      let paddedStr = str.replace(/-/g, "+").replace(/_/g, "/");
      while (paddedStr.length % 4) {
        paddedStr += "=";
      }
      return decodeURIComponent(
        atob(paddedStr)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
    } catch (e) {
      return null;
    }
  };

  useEffect(() => {
    if (!token.trim()) {
      setDecoded(null);
      return;
    }

    const parts = token.trim().split(".");
    if (parts.length !== 3) {
      setDecoded({
        header: null,
        payload: null,
        signature: "",
        error: "Invalid JWT Format. A valid JWT consists of 3 parts separated by dots (Header.Payload.Signature)."
      });
      return;
    }

    const headerStr = safeB64Decode(parts[0]);
    const payloadStr = safeB64Decode(parts[1]);

    if (!headerStr || !payloadStr) {
      setDecoded({
        header: null,
        payload: null,
        signature: "",
        error: "Failed to decode base64 strings. The token might be corrupted."
      });
      return;
    }

    try {
      setDecoded({
        header: JSON.parse(headerStr),
        payload: JSON.parse(payloadStr),
        signature: parts[2]
      });
    } catch (e) {
      setDecoded({
        header: null,
        payload: null,
        signature: "",
        error: "Invalid JSON format inside the decoded strings."
      });
    }
  }, [token]);

  return (
    <ToolLayout
      title="JWT Decoder"
      description="Decode JSON Web Tokens (JWT) instantly. View the decoded header and payload directly in your browser without sending sensitive tokens to any server."
      slug="jwt-decoder"
      howToUse={[
        "Step 1: Paste your encoded JSON Web Token (JWT) into the top input box.",
        "Step 2: The tool instantly splits your token into its 3 parts: Header, Payload, and Signature.",
        "Step 3: The Header and Payload are automatically decoded from Base64Url format into readable JSON.",
        "Step 4: Inspect your claims (like expiration times, user IDs, and roles).",
        "Step 5: Your token is processed securely within your browser and is never stored or transmitted."
      ]}
      features={[
        "100% Client-Side Decoding: Your sensitive tokens never leave your computer",
        "Instantly decodes both the Header and Payload into formatted JSON",
        "Automatically handles Base64Url decoding perfectly",
        "Clear error messages if your token is corrupted or malformed",
        "Beautiful syntax-highlighted JSON output"
      ]}
      faqs={[
        {
          question: "Is it safe to paste my production JWT here?",
          answer: "Yes, absolutely. This tool runs 100% locally in your web browser using JavaScript. No data is ever sent to a server, logged, or stored anywhere. Your secrets remain secret.",
        },
        {
          question: "Can this tool verify the signature of my token?",
          answer: "No. Verifying a JWT signature requires the private key or secret string that was used to sign the token on the server. Since we are a client-side tool, we only decode the publicly readable data (Header and Payload).",
        },
        {
          question: "Why can anyone read my JWT payload?",
          answer: "JSON Web Tokens are Base64Url encoded, not encrypted. They are designed to guarantee data integrity (via the signature), not data privacy. You should never put sensitive passwords or secrets inside a JWT payload.",
        },
        {
          question: "What do the different colors mean in a JWT?",
          answer: "A standard JWT consists of three parts separated by dots. The red part is the Header (algorithm info), the purple/blue part is the Payload (your actual data/claims), and the green part is the Signature (for verification).",
        },
      ]}
    >
      <div className="flex flex-col gap-8 max-w-5xl mx-auto w-full">
        
        {/* Input Area */}
        <div className="flex flex-col gap-3">
          <label className="text-sm font-bold text-foreground">Encoded Token (JWT)</label>
          <textarea
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI..."
            className="w-full h-40 rounded-xl border border-input-border bg-input px-4 py-3 font-mono text-sm text-foreground focus:border-primary focus:outline-none resize-none shadow-sm"
          />
        </div>

        {/* Error State */}
        {decoded?.error && (
          <div className="p-4 rounded-xl bg-danger/10 border border-danger/20 text-danger text-sm font-bold animate-in fade-in">
            {decoded.error}
          </div>
        )}

        {/* Decoded Output */}
        {decoded && !decoded.error && (
          <div className="grid md:grid-cols-2 gap-8 animate-in fade-in duration-500">
            
            {/* Header */}
            <div className="flex flex-col gap-3">
              <label className="text-sm font-bold text-danger flex items-center gap-2">
                HEADER:
                <span className="text-xs text-muted-foreground font-normal tracking-wide">ALGORITHM & TOKEN TYPE</span>
              </label>
              <div className="w-full h-full min-h-[150px] rounded-xl border border-danger/30 bg-input p-4 overflow-hidden shadow-sm">
                <pre className="font-mono text-sm text-foreground break-words whitespace-pre-wrap">
                  {JSON.stringify(decoded.header, null, 2)}
                </pre>
              </div>
            </div>

            {/* Payload */}
            <div className="flex flex-col gap-3 md:col-span-2">
              <label className="text-sm font-bold text-primary flex items-center gap-2">
                PAYLOAD:
                <span className="text-xs text-muted-foreground font-normal tracking-wide">DATA & CLAIMS</span>
              </label>
              <div className="w-full h-full min-h-[250px] rounded-xl border border-primary/30 bg-input p-4 overflow-hidden shadow-sm">
                <pre className="font-mono text-sm text-foreground break-words whitespace-pre-wrap">
                  {JSON.stringify(decoded.payload, null, 2)}
                </pre>
              </div>
            </div>

            {/* Signature */}
            <div className="flex flex-col gap-3 md:col-span-2">
              <label className="text-sm font-bold text-success flex items-center gap-2">
                SIGNATURE
              </label>
              <div className="w-full rounded-xl border border-success/30 bg-input p-4 shadow-sm">
                <p className="font-mono text-sm text-success break-all">
                  {decoded.signature}
                </p>
              </div>
            </div>

          </div>
        )}

      </div>
    </ToolLayout>
  );
}
