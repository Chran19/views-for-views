"use client";

import React, { useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import bcrypt from "bcryptjs";

export default function BcryptGeneratorTool() {
  // Generate State
  const [passwordToHash, setPasswordToHash] = useState("my_super_secret_password");
  const [rounds, setRounds] = useState(10);
  const [generatedHash, setGeneratedHash] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  // Verify State
  const [hashToVerify, setHashToVerify] = useState("");
  const [passwordToVerify, setPasswordToVerify] = useState("");
  const [verifyResult, setVerifyResult] = useState<boolean | null>(null);

  const handleGenerate = () => {
    if (!passwordToHash) return;
    setIsGenerating(true);
    
    // Use setTimeout to avoid blocking the UI thread completely, 
    // although bcryptjs in browser can be slow on high rounds
    setTimeout(() => {
      try {
        const salt = bcrypt.genSaltSync(rounds);
        const hash = bcrypt.hashSync(passwordToHash, salt);
        setGeneratedHash(hash);
      } catch (err) {
        console.error("Hashing failed", err);
      }
      setIsGenerating(false);
    }, 100);
  };

  const handleVerify = () => {
    if (!hashToVerify || !passwordToVerify) return;
    try {
      const match = bcrypt.compareSync(passwordToVerify, hashToVerify);
      setVerifyResult(match);
    } catch (err) {
      setVerifyResult(false);
    }
  };

  const copyToClipboard = () => {
    if (!generatedHash) return;
    navigator.clipboard.writeText(generatedHash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="Bcrypt Password Hash Generator"
      description="Generate and verify Bcrypt password hashes securely directly in your browser. None of your passwords are ever sent to our servers."
      slug="bcrypt-generator"
      howToUse={[
        "To Generate: Enter a plaintext password, select your preferred cost factor (rounds), and click Generate.",
        "To Verify: Paste an existing Bcrypt hash and a plaintext password to check if they match.",
        "Use the generated hashes for your database seeds or testing environments."
      ]}
      features={[
        "100% secure client-side generation (zero server data transmission)",
        "Configurable Cost Factor (Rounds from 4 to 15)",
        "Instant hash verification tool built-in",
        "Generates standard $2a$ format Bcrypt hashes"
      ]}
      faqs={[
        {
          question: "Is it safe to generate hashes online?",
          answer: "Usually, no. However, this specific tool uses a client-side JavaScript library (bcryptjs). The hashing happens entirely inside your browser's memory. Your password never leaves your computer."
        },
        {
          question: "What are 'Rounds' or 'Cost Factor'?",
          answer: "The cost factor determines how many iterations the hashing algorithm performs. Higher rounds make the hash exponentially slower to generate (and therefore harder for hackers to brute-force), but it will also slow down your application's login speed. 10 or 12 are standard defaults."
        }
      ]}
    >
      <div className="mx-auto max-w-5xl grid md:grid-cols-2 gap-8">
        
        {/* Generator Section */}
        <div className="rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3 border-b border-border pb-4">
            <div className="bg-primary/10 p-2 rounded-lg text-primary">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
            </div>
            <h2 className="text-xl font-bold text-foreground">Generate Hash</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Plaintext Password</label>
              <input
                type="text"
                value={passwordToHash}
                onChange={(e) => setPasswordToHash(e.target.value)}
                placeholder="Enter password..."
                className="w-full rounded-xl border border-border bg-background px-4 py-3 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-foreground">Rounds (Cost Factor)</label>
                <span className="text-sm font-bold text-primary">{rounds}</span>
              </div>
              <input
                type="range"
                min="4"
                max="15"
                value={rounds}
                onChange={(e) => setRounds(parseInt(e.target.value))}
                className="w-full accent-primary"
              />
              <p className="text-xs text-muted-foreground mt-2">
                Higher rounds increase security but take exponentially longer to compute. 10 is standard.
              </p>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !passwordToHash}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary px-8 py-3.5 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20 disabled:opacity-50"
            >
              {isGenerating ? "Hashing..." : "Generate Bcrypt Hash"}
            </button>
          </div>

          {generatedHash && (
            <div className="pt-4 border-t border-border">
              <label className="block text-sm font-medium text-foreground mb-2 flex justify-between">
                Resulting Hash
                <button onClick={copyToClipboard} className="text-primary hover:underline">
                  {copied ? "Copied!" : "Copy"}
                </button>
              </label>
              <div className="p-4 bg-muted/50 rounded-xl border border-border/50 font-mono text-sm text-foreground break-all">
                {generatedHash}
              </div>
            </div>
          )}
        </div>

        {/* Verifier Section */}
        <div className="rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3 border-b border-border pb-4">
            <div className="bg-success/10 p-2 rounded-lg text-success">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <h2 className="text-xl font-bold text-foreground">Verify Hash</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Bcrypt Hash</label>
              <input
                type="text"
                value={hashToVerify}
                onChange={(e) => {
                  setHashToVerify(e.target.value);
                  setVerifyResult(null);
                }}
                placeholder="e.g. $2a$10$..."
                className="w-full rounded-xl border border-border bg-background px-4 py-3 font-mono text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Plaintext Password to Check</label>
              <input
                type="text"
                value={passwordToVerify}
                onChange={(e) => {
                  setPasswordToVerify(e.target.value);
                  setVerifyResult(null);
                }}
                placeholder="Enter password..."
                className="w-full rounded-xl border border-border bg-background px-4 py-3 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <button
              onClick={handleVerify}
              disabled={!hashToVerify || !passwordToVerify}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-surface border-2 border-border px-8 py-3.5 font-semibold text-foreground hover:bg-muted transition-colors disabled:opacity-50"
            >
              Verify Match
            </button>
          </div>

          {verifyResult !== null && (
            <div className={`pt-4 border-t border-border flex items-center gap-3 p-4 rounded-xl ${verifyResult ? 'bg-success/10 text-success border border-success/20' : 'bg-destructive/10 text-destructive border border-destructive/20'}`}>
              {verifyResult ? (
                <>
                  <svg className="w-6 h-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  <div>
                    <div className="font-bold">Match Found!</div>
                    <div className="text-sm opacity-90">The password matches the hash.</div>
                  </div>
                </>
              ) : (
                <>
                  <svg className="w-6 h-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  <div>
                    <div className="font-bold">No Match</div>
                    <div className="text-sm opacity-90">The password does NOT match the hash.</div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

      </div>
    </ToolLayout>
  );
}
