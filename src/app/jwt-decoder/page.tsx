"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

interface DecodedJWT {
  header: any;
  payload: any;
  signature: string;
  error?: string;
  parts?: string[];
}

export default function JwtDecoderPage() {
  const [token, setToken] = useState<string>("");
  const [decoded, setDecoded] = useState<DecodedJWT | null>(null);
  const [now, setNow] = useState(Date.now() / 1000);

  // Helper to safely decode URL-safe base64 strings
  const safeB64Decode = (str: string) => {
    try {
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
    const interval = setInterval(() => setNow(Date.now() / 1000), 1000);
    return () => clearInterval(interval);
  }, []);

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
        error: "Invalid JWT Format. A valid JWT consists of 3 parts separated by dots (Header.Payload.Signature).",
        parts: parts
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
        error: "Failed to decode base64 strings. The token might be corrupted.",
        parts: parts
      });
      return;
    }

    try {
      setDecoded({
        header: JSON.parse(headerStr),
        payload: JSON.parse(payloadStr),
        signature: parts[2],
        parts: parts
      });
    } catch (e) {
      setDecoded({
        header: null,
        payload: null,
        signature: "",
        error: "Invalid JSON format inside the decoded strings.",
        parts: parts
      });
    }
  }, [token]);

  const syntaxHighlight = (json: any) => {
    if (typeof json !== 'string') {
         json = JSON.stringify(json, undefined, 2);
    }
    json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, function (match: any) {
        let cls = 'text-primary'; // number
        if (/^"/.test(match)) {
            if (/:$/.test(match)) {
                cls = 'text-foreground font-bold'; // key
            } else {
                cls = 'text-success'; // string
            }
        } else if (/true|false/.test(match)) {
            cls = 'text-danger'; // boolean
        } else if (/null/.test(match)) {
            cls = 'text-muted-foreground'; // null
        }
        return '<span class="' + cls + '">' + match + '</span>';
    });
  };

  const getExpirationStatus = (exp: number) => {
      const diff = exp - now;
      if (diff < 0) {
          const absDiff = Math.abs(diff);
          if (absDiff < 60) return `Expired ${Math.floor(absDiff)} seconds ago`;
          if (absDiff < 3600) return `Expired ${Math.floor(absDiff/60)} minutes ago`;
          if (absDiff < 86400) return `Expired ${Math.floor(absDiff/3600)} hours ago`;
          return `Expired ${Math.floor(absDiff/86400)} days ago`;
      } else {
          if (diff < 60) return `Expires in ${Math.floor(diff)} seconds`;
          if (diff < 3600) return `Expires in ${Math.floor(diff/60)} minutes`;
          if (diff < 86400) return `Expires in ${Math.floor(diff/3600)} hours`;
          return `Expires in ${Math.floor(diff/86400)} days`;
      }
  };

  return (
    <ToolLayout
      title="Advanced JWT Decoder"
      description="Instantly decode JSON Web Tokens securely directly in your browser. Features beautiful syntax highlighting, live expiration tracking, and color-coded token breakdowns."
      slug="jwt-decoder"
      howToUse={[
        "Step 1: Paste your encoded JSON Web Token (JWT) into the top input box.",
        "Step 2: The tool instantly splits your token into its 3 parts: Header, Payload, and Signature.",
        "Step 3: Check the real-time 'Expiration Tracker' to see if the token is still valid.",
        "Step 4: Inspect your decoded claims (like user IDs, emails, and roles) in the JSON viewer.",
        "Step 5: Your token is processed 100% securely within your browser memory."
      ]}
      features={[
        "100% Client-Side Privacy: Your sensitive authorization tokens never leave your computer.",
        "Live Expiration Tracking: Automatically reads the 'exp' claim and displays a countdown or human-readable 'expired ago' time.",
        "Color-Coded Breakdown: Visually maps the Header (Red), Payload (Purple), and Signature (Green) to match industry standard debugging tools.",
        "Syntax Highlighting: Formats the decoded JSON into beautifully styled, readable code blocks.",
        "Instant Error Checking: Validates token structure and alerts you to malformed base64 issues."
      ]}
      faqs={[
        {
          question: "Is it safe to paste my production JWT here?",
          answer: "Yes, absolutely. This tool runs 100% locally in your web browser using JavaScript. No data is ever sent to a server, logged, or stored anywhere. Your secrets remain secret."
        },
        {
          question: "Can this tool verify the signature of my token?",
          answer: "No. Verifying a JWT signature requires the private key or secret string that was used to sign the token on the server. Since we are a client-side tool, we only decode the publicly readable data (Header and Payload)."
        },
        {
          question: "Why can anyone read my JWT payload?",
          answer: "JSON Web Tokens are Base64Url encoded, not encrypted. They are designed to guarantee data integrity (via the signature), not data privacy. You should never put sensitive passwords or secrets inside a JWT payload."
        },
        {
          question: "What do the different colors mean in a JWT?",
          answer: "A standard JWT consists of three parts separated by dots. The red part is the Header (algorithm info), the purple/blue part is the Payload (your actual data/claims), and the green part is the Signature (for verification)."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full items-start">
        
        {/* Input Area */}
        <div className="w-full flex flex-col gap-4 bg-card p-6 sm:p-8 rounded-3xl border border-border shadow-lg">
          <div className="flex justify-between items-center">
             <label className="text-sm font-black text-foreground uppercase tracking-widest flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                Encoded Token (JWT)
             </label>
             {token && (
                <button 
                  onClick={() => setToken("")}
                  className="text-[10px] font-bold text-muted-foreground hover:text-danger uppercase tracking-wider bg-surface px-3 py-1.5 rounded-md border border-border transition-colors"
                >
                  Clear Token
                </button>
             )}
          </div>
          
          <div className="relative">
             <textarea
               value={token}
               onChange={(e) => setToken(e.target.value)}
               placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI..."
               className="w-full h-40 rounded-2xl border border-input-border bg-input px-6 py-5 font-mono text-sm text-transparent caret-foreground focus:border-primary focus:outline-none resize-none shadow-inner absolute inset-0 z-10"
             />
             
             {/* Colored syntax overlay */}
             <div className="absolute inset-0 z-0 p-5 px-6 font-mono text-sm pointer-events-none break-all whitespace-pre-wrap overflow-hidden">
                {decoded?.parts && decoded.parts.length > 0 ? (
                   <>
                      <span className="text-danger font-bold">{decoded.parts[0]}</span>
                      {decoded.parts.length > 1 && <span className="text-foreground">.</span>}
                      {decoded.parts.length > 1 && <span className="text-[#a855f7] font-bold">{decoded.parts[1]}</span>}
                      {decoded.parts.length > 2 && <span className="text-foreground">.</span>}
                      {decoded.parts.length > 2 && <span className="text-success font-bold">{decoded.parts[2]}</span>}
                   </>
                ) : (
                   <span className="text-muted-foreground/50">eyJhbGciOiJIUzI1NiIsInR5cCI...</span>
                )}
             </div>
          </div>
        </div>

        {/* Error State */}
        {decoded?.error && (
          <div className="w-full p-4 rounded-xl bg-danger/10 border border-danger/20 text-danger text-sm font-bold flex items-center gap-3 animate-in fade-in">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
            {decoded.error}
          </div>
        )}

        {/* Expiration Tracker */}
        {decoded && !decoded.error && decoded.payload?.exp && (
           <div className={`w-full p-5 rounded-2xl border flex items-center justify-between shadow-sm animate-in zoom-in-95 ${decoded.payload.exp < now ? 'bg-danger/10 border-danger/20 text-danger' : 'bg-success/10 border-success/20 text-success'}`}>
              <div className="flex items-center gap-3">
                 {decoded.payload.exp < now ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                 ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                 )}
                 <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-80">Token Status</span>
                    <span className="text-lg font-black">{getExpirationStatus(decoded.payload.exp)}</span>
                 </div>
              </div>
              <div className="flex flex-col text-right">
                 <span className="text-[10px] font-black uppercase tracking-widest opacity-80">Exact Expiration</span>
                 <span className="text-sm font-bold opacity-90">{new Date(decoded.payload.exp * 1000).toLocaleString()}</span>
              </div>
           </div>
        )}

        {/* Decoded Output */}
        {decoded && !decoded.error && (
          <div className="grid lg:grid-cols-2 gap-8 w-full animate-in fade-in duration-500">
            
            {/* Header */}
            <div className="flex flex-col gap-3">
              <label className="text-sm font-black text-danger flex items-center justify-between px-2 uppercase tracking-widest">
                <span>Header</span>
                <span className="text-[10px] bg-danger/10 px-2 py-1 rounded text-danger">Algorithm & Type</span>
              </label>
              <div className="w-full h-full min-h-[150px] rounded-3xl border border-danger/30 bg-card p-6 shadow-sm overflow-auto">
                <pre 
                   className="font-mono text-sm break-words whitespace-pre-wrap"
                   dangerouslySetInnerHTML={{ __html: syntaxHighlight(decoded.header) }}
                />
              </div>
            </div>

            {/* Payload */}
            <div className="flex flex-col gap-3 lg:col-span-2">
              <label className="text-sm font-black text-[#a855f7] flex items-center justify-between px-2 uppercase tracking-widest">
                <span>Payload</span>
                <span className="text-[10px] bg-[#a855f7]/10 px-2 py-1 rounded text-[#a855f7]">Data & Claims</span>
              </label>
              <div className="w-full h-full min-h-[250px] rounded-3xl border border-[#a855f7]/30 bg-card p-6 shadow-sm overflow-auto">
                <pre 
                   className="font-mono text-sm break-words whitespace-pre-wrap"
                   dangerouslySetInnerHTML={{ __html: syntaxHighlight(decoded.payload) }}
                />
              </div>
            </div>

            {/* Signature */}
            <div className="flex flex-col gap-3 lg:col-span-2">
              <label className="text-sm font-black text-success flex items-center justify-between px-2 uppercase tracking-widest">
                <span>Signature</span>
                <span className="text-[10px] bg-success/10 px-2 py-1 rounded text-success">Verification</span>
              </label>
              <div className="w-full rounded-3xl border border-success/30 bg-success/5 p-6 shadow-sm">
                <p className="font-mono text-sm text-success break-all font-bold">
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
