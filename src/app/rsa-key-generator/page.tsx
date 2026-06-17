"use client";

import React, { useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import forge from "node-forge";

export default function RsaGeneratorTool() {
  const [keySize, setKeySize] = useState<number>(2048);
  const [publicKey, setPublicKey] = useState("");
  const [privateKey, setPrivateKey] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedPub, setCopiedPub] = useState(false);
  const [copiedPriv, setCopiedPriv] = useState(false);

  const generateKeys = () => {
    setIsGenerating(true);
    setPublicKey("");
    setPrivateKey("");

    // Use setTimeout so the UI can update and show the "Generating..." spinner
    // Generating large RSA keys (especially 4096-bit) blocks the main thread
    setTimeout(() => {
      try {
        forge.pki.rsa.generateKeyPair({ bits: keySize, workers: -1 }, (err, keypair) => {
          if (err) {
            console.error("Key generation failed", err);
            setIsGenerating(false);
            return;
          }

          const pubPem = forge.pki.publicKeyToPem(keypair.publicKey);
          const privPem = forge.pki.privateKeyToPem(keypair.privateKey);

          setPublicKey(pubPem);
          setPrivateKey(privPem);
          setIsGenerating(false);
        });
      } catch (error) {
        console.error("Key generation error", error);
        setIsGenerating(false);
      }
    }, 100);
  };

  const copyKey = (keyType: "public" | "private") => {
    if (keyType === "public" && publicKey) {
      navigator.clipboard.writeText(publicKey);
      setCopiedPub(true);
      setTimeout(() => setCopiedPub(false), 2000);
    } else if (keyType === "private" && privateKey) {
      navigator.clipboard.writeText(privateKey);
      setCopiedPriv(true);
      setTimeout(() => setCopiedPriv(false), 2000);
    }
  };

  const downloadKey = (keyType: "public" | "private") => {
    const data = keyType === "public" ? publicKey : privateKey;
    if (!data) return;
    
    const blob = new Blob([data], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = keyType === "public" ? "public_key.pem" : "private_key.pem";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout
      title="RSA Key Pair Generator"
      description="Generate secure RSA public and private key pairs instantly in your browser. Perfect for JWT signing, SSH authentication, and secure data encryption."
      slug="rsa-key-generator"
      howToUse={[
        "Select your desired key size (2048-bit is the current standard).",
        "Click the 'Generate Key Pair' button.",
        "Wait a moment (larger keys take longer to compute).",
        "Copy or download the generated PEM-formatted keys for your project."
      ]}
      features={[
        "100% secure client-side generation (keys never leave your browser)",
        "Supports 1024, 2048, and 4096-bit key sizes",
        "Generates standard PKCS#8 / SPKI PEM formats",
        "One-click copy and file download"
      ]}
      faqs={[
        {
          question: "Is it safe to generate RSA keys online?",
          answer: "Yes, provided the tool does not send the generated keys to a server. This tool uses a JavaScript library (node-forge) to compute the math entirely in your local browser memory. No network requests are made during generation."
        },
        {
          question: "Which key size should I choose?",
          answer: "2048-bit is the industry standard for most modern applications, providing an excellent balance between security and performance. 1024-bit is considered weak by modern standards. 4096-bit is highly secure but significantly slower to generate and use."
        }
      ]}
    >
      <div className="mx-auto max-w-5xl space-y-8">
        
        {/* Controls */}
        <div className="rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm text-center">
          <h2 className="text-xl font-bold text-foreground mb-6">Select Key Size</h2>
          
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            {[1024, 2048, 4096].map((size) => (
              <button
                key={size}
                onClick={() => setKeySize(size)}
                className={`px-8 py-4 rounded-xl font-bold transition-all ${
                  keySize === size 
                    ? "bg-primary text-primary-foreground shadow-md ring-2 ring-primary ring-offset-2 ring-offset-background" 
                    : "bg-muted text-muted-foreground hover:bg-muted/80 border border-border"
                }`}
              >
                {size}-bit
              </button>
            ))}
          </div>

          <button
            onClick={generateKeys}
            disabled={isGenerating}
            className="w-full max-w-md mx-auto flex items-center justify-center gap-3 rounded-xl bg-primary px-8 py-4 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20 disabled:opacity-50 text-lg"
          >
            {isGenerating ? (
              <>
                <svg className="h-6 w-6 animate-spin" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Computing Keys (may take a moment)...
              </>
            ) : (
              <>
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>
                Generate Key Pair
              </>
            )}
          </button>
        </div>

        {/* Results */}
        {(publicKey || privateKey) && (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Public Key */}
            <div className="rounded-3xl border border-border bg-surface overflow-hidden shadow-sm flex flex-col h-[600px]">
              <div className="bg-success/10 px-6 py-4 border-b border-success/20 flex items-center justify-between">
                <div className="flex items-center gap-2 text-success">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" /></svg>
                  <h3 className="font-bold uppercase tracking-wider">Public Key</h3>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => downloadKey("public")} className="p-2 bg-background rounded-lg hover:bg-muted text-foreground transition-colors" title="Download .pem">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                  </button>
                  <button onClick={() => copyKey("public")} className="text-xs font-medium bg-background text-foreground hover:bg-muted px-3 py-1.5 rounded-lg transition-colors">
                    {copiedPub ? "Copied!" : "Copy"}
                  </button>
                </div>
              </div>
              <textarea
                readOnly
                value={publicKey}
                className="flex-1 w-full bg-background p-6 text-sm font-mono text-foreground focus:outline-none resize-none leading-relaxed"
                spellCheck="false"
              />
            </div>

            {/* Private Key */}
            <div className="rounded-3xl border border-destructive/30 bg-surface overflow-hidden shadow-sm flex flex-col h-[600px]">
              <div className="bg-destructive/10 px-6 py-4 border-b border-destructive/20 flex items-center justify-between">
                <div className="flex items-center gap-2 text-destructive">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                  <h3 className="font-bold uppercase tracking-wider">Private Key</h3>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => downloadKey("private")} className="p-2 bg-background rounded-lg hover:bg-muted text-foreground transition-colors" title="Download .pem">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                  </button>
                  <button onClick={() => copyKey("private")} className="text-xs font-medium bg-background text-foreground hover:bg-muted px-3 py-1.5 rounded-lg transition-colors">
                    {copiedPriv ? "Copied!" : "Copy"}
                  </button>
                </div>
              </div>
              <textarea
                readOnly
                value={privateKey}
                className="flex-1 w-full bg-background p-6 text-sm font-mono text-foreground focus:outline-none resize-none leading-relaxed"
                spellCheck="false"
              />
              <div className="bg-destructive/5 p-3 text-center text-xs text-destructive border-t border-destructive/20 font-medium">
                Keep this key secret. Never commit it to version control!
              </div>
            </div>
          </div>
        )}

      </div>
    </ToolLayout>
  );
}
