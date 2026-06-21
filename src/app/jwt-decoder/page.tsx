"use client";

import { useState, useEffect, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";
import CryptoJS from "crypto-js";

interface DecodedJWT {
  header: any;
  payload: any;
  signature: string;
  error?: string;
  parts?: string[];
}

const getStandardClaims = (payload: any) => {
   if (!payload || typeof payload !== 'object') return [];
   const claims = [];
   if (payload.iss) claims.push({ key: 'iss', name: 'Issuer', desc: 'Principal that issued the JWT', value: payload.iss });
   if (payload.sub) claims.push({ key: 'sub', name: 'Subject', desc: 'Principal that is the subject of the JWT', value: payload.sub });
   if (payload.aud) claims.push({ key: 'aud', name: 'Audience', desc: 'Recipients that the JWT is intended for', value: Array.isArray(payload.aud) ? payload.aud.join(', ') : payload.aud });
   if (payload.exp) claims.push({ key: 'exp', name: 'Expiration Time', desc: 'Time after which the JWT expires', value: new Date(payload.exp * 1000).toLocaleString() });
   if (payload.nbf) claims.push({ key: 'nbf', name: 'Not Before', desc: 'Time before which the JWT must not be accepted', value: new Date(payload.nbf * 1000).toLocaleString() });
   if (payload.iat) claims.push({ key: 'iat', name: 'Issued At', desc: 'Time at which the JWT was issued', value: new Date(payload.iat * 1000).toLocaleString() });
   if (payload.jti) claims.push({ key: 'jti', name: 'JWT ID', desc: 'Unique identifier for the JWT', value: payload.jti });
   return claims;
};

export default function JwtDecoderPage() {
  const [token, setToken] = useState<string>("");
  const [secret, setSecret] = useState<string>("");
  const [decoded, setDecoded] = useState<DecodedJWT | null>(null);
  const [now, setNow] = useState(Date.now() / 1000);

  const isSignatureValid = useMemo(() => {
    if (!decoded || !decoded.parts || decoded.parts.length !== 3 || !secret) return undefined;
    const headerAlg = decoded.header?.alg;
    if (!['HS256', 'HS384', 'HS512'].includes(headerAlg)) return null;

    const dataToSign = `${decoded.parts[0]}.${decoded.parts[1]}`;
    let hash;
    if (headerAlg === 'HS256') {
       hash = CryptoJS.HmacSHA256(dataToSign, secret);
    } else if (headerAlg === 'HS384') {
       hash = CryptoJS.HmacSHA384(dataToSign, secret);
    } else if (headerAlg === 'HS512') {
       hash = CryptoJS.HmacSHA512(dataToSign, secret);
    }
    
    if (hash) {
       const base64 = CryptoJS.enc.Base64.stringify(hash);
       const base64url = base64.replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
       return base64url === decoded.parts[2];
    }
    return false;
  }, [decoded, secret]);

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
          answer: "Yes! For HMAC algorithms (HS256, HS384, HS512), you can enter your secret key in the verification section to confirm if the signature is valid."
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
             <div className="flex items-center gap-3">
                <button 
                  onClick={() => setToken("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWUsImlzcyI6Imh0dHBzOi8va2FpemVyLmNvbSIsImF1ZCI6WyJhcGktdjEiLCJ3ZWItY2xpZW50Il0sImV4cCI6MTgwMDAwMDAwMCwibmJmIjoxNjk5OTk5OTAwLCJpYXQiOjE2OTk5OTk5OTksImp0aSI6ImE1YmQ4ZGM4LTMzMmItNGVkNi1hN2VlLTYyOTQ3ZWIyOTViMSJ9.Z4mP3tVfU3V94XvL8x_2G6w6d-XvB5kE8mX_5B3W9h8")}
                  className="text-[10px] font-bold text-primary hover:bg-primary hover:text-primary-foreground uppercase tracking-wider bg-primary/10 px-3 py-1.5 rounded-md border border-primary/20 transition-colors"
                >
                  Load Sample
                </button>
                {token && (
                   <button 
                     onClick={() => setToken("")}
                     className="text-[10px] font-bold text-muted-foreground hover:text-danger uppercase tracking-wider bg-surface px-3 py-1.5 rounded-md border border-border transition-colors"
                   >
                     Clear Token
                   </button>
                )}
             </div>
          </div>
          
          <div className="relative h-48 sm:h-56">
             <textarea
               value={token}
               onChange={(e) => setToken(e.target.value)}
               placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI..."
               className="w-full h-full rounded-2xl border border-input-border px-6 py-5 font-mono text-sm text-transparent caret-foreground focus:border-primary focus:outline-none resize-none shadow-inner absolute inset-0 z-10 bg-transparent"
               spellCheck="false"
             />
             
             {/* Colored syntax overlay */}
             <div className="absolute inset-0 z-0 bg-input rounded-2xl border border-transparent px-6 py-5 font-mono text-sm pointer-events-none break-all whitespace-pre-wrap overflow-hidden">
                {token ? (
                   decoded?.parts && decoded.parts.length === 3 && !decoded.error ? (
                      <>
                         <span className="text-danger font-bold">{decoded.parts[0]}</span>
                         <span className="text-foreground">.</span>
                         <span className="text-[#a855f7] font-bold">{decoded.parts[1]}</span>
                         <span className="text-foreground">.</span>
                         <span className="text-success font-bold">{decoded.parts[2]}</span>
                      </>
                   ) : (
                      <span className="text-foreground">{token}</span>
                   )
                ) : (
                   <span className="text-muted-foreground/50">eyJhbGciOiJIUzI1NiIsInR5cCI...</span>
                )}
             </div>
          </div>

          {/* Quick Actions */}
          {token && !decoded?.error && (
             <div className="flex flex-wrap items-center gap-3 pt-2 animate-in fade-in">
                <button 
                  onClick={() => {
                     navigator.clipboard.writeText(`Authorization: Bearer ${token}`);
                  }}
                  className="flex items-center gap-2 text-xs font-bold text-foreground bg-surface hover:bg-primary/10 hover:text-primary px-4 py-2.5 rounded-xl border border-border transition-colors shadow-sm"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
                  Copy as Bearer Header
                </button>
                <button 
                  onClick={() => {
                     navigator.clipboard.writeText(`curl -H "Authorization: Bearer ${token}" https://api.example.com/data`);
                  }}
                  className="flex items-center gap-2 text-xs font-bold text-foreground bg-surface hover:bg-primary/10 hover:text-primary px-4 py-2.5 rounded-xl border border-border transition-colors shadow-sm"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/></svg>
                  Copy cURL Example
                </button>
             </div>
          )}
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

            {/* Signature & Verification */}
            <div className="flex flex-col gap-3 lg:col-span-2">
              <label className="text-sm font-black text-success flex items-center justify-between px-2 uppercase tracking-widest">
                <span>Signature</span>
                <span className="text-[10px] bg-success/10 px-2 py-1 rounded text-success">Verification</span>
              </label>
              <div className="w-full rounded-3xl border border-success/30 bg-success/5 p-6 shadow-sm flex flex-col gap-5">
                <p className="font-mono text-sm text-success break-all font-bold">
                  {decoded.signature}
                </p>

                <div className="mt-2 pt-5 border-t border-success/20 flex flex-col gap-3">
                   <label className="text-xs font-bold text-foreground uppercase tracking-widest flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                      Verify Signature (HMAC)
                   </label>
                   <input
                     type="text"
                     value={secret}
                     onChange={(e) => setSecret(e.target.value)}
                     placeholder="Enter your secret key to verify (HS256/HS384/HS512)..."
                     className="w-full rounded-xl border border-input-border bg-card px-5 py-4 font-mono text-sm text-foreground focus:border-primary focus:outline-none shadow-inner"
                   />
                   {secret && (
                      <div className="flex items-center gap-2 mt-1">
                         {isSignatureValid === true && (
                           <span className="text-success font-bold text-sm bg-success/10 px-4 py-2 rounded flex items-center gap-2 border border-success/20">
                             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                             Signature Verified!
                           </span>
                         )}
                         {isSignatureValid === false && (
                           <span className="text-danger font-bold text-sm bg-danger/10 px-4 py-2 rounded flex items-center gap-2 border border-danger/20">
                             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                             Invalid Signature
                           </span>
                         )}
                         {isSignatureValid === null && (
                           <span className="text-warning font-bold text-sm bg-warning/10 px-4 py-2 rounded flex items-center gap-2 border border-warning/20">
                             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                             Algorithm not supported (Only HS256/384/512 supported client-side)
                           </span>
                         )}
                      </div>
                   )}
                </div>
              </div>
            </div>

            {/* Registered Claims Analysis (NEW FEATURE) */}
            {getStandardClaims(decoded.payload).length > 0 && (
               <div className="flex flex-col gap-3 lg:col-span-2">
                 <label className="text-sm font-black text-warning flex items-center justify-between px-2 uppercase tracking-widest">
                   <span className="flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                      Registered Claims Analysis
                   </span>
                   <span className="text-[10px] bg-warning/10 px-2 py-1 rounded text-warning">Auto-Detected</span>
                 </label>
                 <div className="w-full rounded-3xl border border-warning/30 bg-card shadow-sm overflow-hidden">
                    <div className="grid grid-cols-1 divide-y divide-border/50">
                       {getStandardClaims(decoded.payload).map(claim => (
                          <div key={claim.key} className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-surface transition-colors">
                             <div className="flex flex-col">
                                <span className="font-mono font-bold text-foreground flex items-center gap-2">
                                   <span className="bg-warning/20 text-warning px-2 py-0.5 rounded text-xs">{claim.key}</span>
                                   {claim.name}
                                </span>
                                <span className="text-xs text-muted-foreground mt-1">{claim.desc}</span>
                             </div>
                             <span className="font-mono text-sm text-foreground bg-input px-3 py-1.5 rounded-lg border border-border shadow-inner truncate max-w-[250px] sm:max-w-md">
                                {claim.value}
                             </span>
                          </div>
                       ))}
                    </div>
                 </div>
               </div>
            )}

          </div>
        )}

      </div>
    </ToolLayout>
  );
}
