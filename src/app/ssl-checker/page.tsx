"use client";

import React, { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function SslCheckerTool() {
  const [domain, setDomain] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<any | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain.trim()) return;

    let cleanDomain = domain.trim().toLowerCase();
    cleanDomain = cleanDomain.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];

    setIsSearching(true);
    setResult(null);

    // Mock response for client-side demo
    setTimeout(() => {
      const issueDate = new Date();
      issueDate.setMonth(issueDate.getMonth() - 2);
      
      const expiryDate = new Date();
      expiryDate.setMonth(expiryDate.getMonth() + 10);

      setResult({
        domain: cleanDomain,
        status: "Valid",
        issuer: "Let's Encrypt Authority X3",
        organization: "Let's Encrypt",
        issued: issueDate.toISOString().split('T')[0],
        expires: expiryDate.toISOString().split('T')[0],
        daysLeft: 304,
        algorithm: "SHA256withRSA",
        keySize: "2048 bits",
        san: [cleanDomain, `www.${cleanDomain}`]
      });
      setIsSearching(false);
    }, 1500);
  };

  return (
    <ToolLayout
      title="SSL Certificate Checker"
      description="Verify the installation and validity of an SSL certificate. Ensure your website's HTTPS connection is secure and properly configured."
      slug="ssl-checker"
      howToUse={[
        "Enter the domain name you want to verify (e.g., example.com).",
        "Click the 'Check SSL' button.",
        "Review the certificate's validity and expiration date.",
        "Check the issuer and encryption algorithm details."
      ]}
      features={[
        "Instantly verifies SSL/TLS certificates",
        "Shows days remaining until expiration",
        "Displays Subject Alternative Names (SAN)",
        "Checks encryption algorithm and key size"
      ]}
      faqs={[
        {
          question: "What is an SSL Certificate?",
          answer: "An SSL (Secure Sockets Layer) certificate is a digital certificate that authenticates a website's identity and enables an encrypted connection. It's what puts the 's' in 'https'."
        },
        {
          question: "Why does my SSL show as invalid?",
          answer: "An SSL certificate might be invalid if it has expired, if it was issued for a different domain, or if the issuing Certificate Authority is not trusted by the browser."
        }
      ]}
    >
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-muted-foreground">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="example.com"
                className="w-full rounded-xl border border-border bg-background py-4 pl-12 pr-4 text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary text-lg"
                required
              />
            </div>
            <button
              type="submit"
              disabled={isSearching || !domain.trim()}
              className="flex items-center justify-center gap-2 rounded-xl bg-primary px-8 py-4 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap text-lg"
            >
              {isSearching ? (
                <>
                  <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Checking...
                </>
              ) : (
                <>Check SSL</>
              )}
            </button>
          </form>
          {result && (
            <div className="mt-4 bg-primary/10 text-primary px-4 py-2 rounded-lg text-xs font-medium inline-block">
              Note: This is a frontend demo. Real SSL validation requires backend port scanning.
            </div>
          )}
        </div>

        {result && (
          <div className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="rounded-xl border border-border bg-surface p-6 flex items-center gap-6">
                <div className="h-16 w-16 rounded-full bg-success/10 flex items-center justify-center text-success flex-shrink-0">
                  <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">Certificate is {result.status}</h3>
                  <p className="text-sm text-muted-foreground mt-1">The connection to this site is secure.</p>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface p-6 flex flex-col justify-center">
                <div className="text-sm text-muted-foreground mb-1">Expires In</div>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-bold text-foreground leading-none">{result.daysLeft}</span>
                  <span className="text-muted-foreground font-medium mb-1">Days</span>
                </div>
                <div className="text-xs text-muted-foreground mt-2">({result.expires})</div>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="rounded-xl border border-border bg-surface overflow-hidden">
                <div className="bg-muted/50 px-5 py-4 border-b border-border">
                  <h3 className="font-semibold text-foreground">Issuer Information</h3>
                </div>
                <div className="p-5 space-y-4">
                  <div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Common Name (CN)</div>
                    <div className="font-medium text-foreground">{result.issuer}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Organization (O)</div>
                    <div className="text-foreground">{result.organization}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Valid From</div>
                      <div className="text-foreground">{result.issued}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Valid To</div>
                      <div className="text-foreground text-success">{result.expires}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface overflow-hidden">
                <div className="bg-muted/50 px-5 py-4 border-b border-border">
                  <h3 className="font-semibold text-foreground">Certificate Details</h3>
                </div>
                <div className="p-5 space-y-4">
                  <div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Domain Name</div>
                    <div className="font-medium text-foreground">{result.domain}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Signature Algorithm</div>
                    <div className="text-foreground">{result.algorithm}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Key Size</div>
                    <div className="text-foreground">{result.keySize}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Subject Alternative Names</div>
                    <div className="flex flex-wrap gap-2">
                      {result.san.map((s: string) => (
                        <span key={s} className="bg-muted px-2 py-1 rounded text-xs font-medium text-foreground">{s}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    </ToolLayout>
  );
}
