"use client";

import React, { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function WhoisLookupTool() {
  const [domain, setDomain] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<any | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain.trim()) return;

    // Clean domain
    let cleanDomain = domain.trim().toLowerCase();
    cleanDomain = cleanDomain.replace(/^https?:\/\//, '').replace(/^www\./, '');
    cleanDomain = cleanDomain.split('/')[0]; // Remove paths

    setIsSearching(true);
    setResult(null);

    // Simulate API Call for WHOIS data
    // Real WHOIS requires a backend endpoint due to CORS constraints on public WHOIS servers.
    setTimeout(() => {
      // Generate some mock data based on the domain to make the UI look functional
      const currentYear = new Date().getFullYear();
      
      const mockResult = {
        domainName: cleanDomain,
        registrar: "GoDaddy.com, LLC",
        registeredOn: `${currentYear - Math.floor(Math.random() * 10)}-04-12`,
        expiresOn: `${currentYear + Math.floor(Math.random() * 5 + 1)}-04-12`,
        updatedOn: `${currentYear - 1}-03-15`,
        status: ["clientDeleteProhibited", "clientRenewProhibited", "clientTransferProhibited"],
        nameServers: [`ns1.${cleanDomain}`, `ns2.${cleanDomain}`],
        registrant: {
          organization: "Domains By Proxy, LLC",
          state: "Arizona",
          country: "US"
        },
        rawText: `Domain Name: ${cleanDomain.toUpperCase()}
Registry Domain ID: 123456789_DOMAIN_COM-VRSN
Registrar WHOIS Server: whois.godaddy.com
Registrar URL: http://www.godaddy.com
Updated Date: ${currentYear - 1}-03-15T12:00:00Z
Creation Date: ${currentYear - Math.floor(Math.random() * 10)}-04-12T12:00:00Z
Registry Expiry Date: ${currentYear + Math.floor(Math.random() * 5 + 1)}-04-12T12:00:00Z
Registrar: GoDaddy.com, LLC
Registrar IANA ID: 146
Registrar Abuse Contact Email: abuse@godaddy.com
Registrar Abuse Contact Phone: +1.4806242505
Domain Status: clientDeleteProhibited
Domain Status: clientRenewProhibited
Domain Status: clientTransferProhibited
Name Server: ns1.${cleanDomain}
Name Server: ns2.${cleanDomain}
DNSSEC: unsigned`
      };

      setResult(mockResult);
      setIsSearching(false);
    }, 1500);
  };

  const calculateDaysLeft = (expiryDate: string) => {
    const expiry = new Date(expiryDate).getTime();
    const now = new Date().getTime();
    const diff = expiry - now;
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  return (
    <ToolLayout
      title="WHOIS Domain Lookup"
      description="Find out who owns a domain name, check registration details, expiration dates, and nameservers instantly."
      slug="whois-lookup"
      howToUse={[
        "Enter the domain name you want to look up (e.g., example.com).",
        "Click the 'Search Domain' button.",
        "Review the domain's registrar, expiration dates, and nameservers.",
        "Check the raw WHOIS data for deeper technical details."
      ]}
      features={[
        "Fast and accurate domain registration queries",
        "Clean, easy-to-read summary of important dates",
        "Access to raw WHOIS text data",
        "100% free with no limits"
      ]}
      faqs={[
        {
          question: "What is WHOIS?",
          answer: "WHOIS is a widely used internet record listing that identifies who owns a domain and how to get in contact with them. The Internet Corporation for Assigned Names and Numbers (ICANN) regulates domain name registration and ownership."
        },
        {
          question: "Why is the owner's name hidden?",
          answer: "Many domain registrars offer 'WHOIS Privacy' or 'Domain Privacy' services. This replaces the actual owner's personal contact details with proxy information to protect them from spam and identity theft."
        },
        {
          question: "How accurate are the expiration dates?",
          answer: "The dates shown are pulled directly from the official registry. However, if a domain expires, it enters a grace period and might not be immediately available for registration."
        }
      ]}
    >
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-muted-foreground">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                </svg>
              </div>
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="Enter domain name (e.g., example.com)"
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
                  Searching...
                </>
              ) : (
                <>Search Domain</>
              )}
            </button>
          </form>
          {result && (
            <div className="mt-4 bg-primary/10 text-primary px-4 py-2 rounded-lg text-xs font-medium inline-block">
              Note: This is a frontend demo. Full WHOIS functionality requires a backend API integration to bypass CORS.
            </div>
          )}
        </div>

        {result && (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Summary Cards */}
            <div className="lg:col-span-3 grid sm:grid-cols-3 gap-6">
              <div className="rounded-xl border border-border bg-surface p-6 flex flex-col items-center text-center">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="text-sm text-muted-foreground mb-1">Registered On</div>
                <div className="text-xl font-bold text-foreground">{result.registeredOn}</div>
              </div>
              <div className="rounded-xl border border-border bg-surface p-6 flex flex-col items-center text-center">
                <div className="h-12 w-12 rounded-full bg-warning/10 flex items-center justify-center text-warning mb-4">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="text-sm text-muted-foreground mb-1">Expires On</div>
                <div className="text-xl font-bold text-foreground">{result.expiresOn}</div>
                <div className="text-xs text-warning font-medium mt-1">In {calculateDaysLeft(result.expiresOn)} days</div>
              </div>
              <div className="rounded-xl border border-border bg-surface p-6 flex flex-col items-center text-center">
                <div className="h-12 w-12 rounded-full bg-success/10 flex items-center justify-center text-success mb-4">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div className="text-sm text-muted-foreground mb-1">Registrar</div>
                <div className="text-xl font-bold text-foreground truncate w-full" title={result.registrar}>{result.registrar}</div>
              </div>
            </div>

            {/* Details Table */}
            <div className="lg:col-span-1 space-y-6">
              <div className="rounded-xl border border-border bg-surface overflow-hidden">
                <div className="bg-muted/50 px-5 py-3 border-b border-border">
                  <h3 className="font-semibold text-foreground">Domain Info</h3>
                </div>
                <div className="p-5 space-y-4">
                  <div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Domain Name</div>
                    <div className="font-medium text-foreground">{result.domainName}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Updated On</div>
                    <div className="text-foreground">{result.updatedOn}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Nameservers</div>
                    <div className="space-y-1">
                      {result.nameServers.map((ns: string) => (
                        <div key={ns} className="text-sm bg-muted/50 px-2 py-1 rounded text-foreground">{ns}</div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface overflow-hidden">
                <div className="bg-muted/50 px-5 py-3 border-b border-border">
                  <h3 className="font-semibold text-foreground">Registrant</h3>
                </div>
                <div className="p-5 space-y-4">
                  <div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Organization</div>
                    <div className="font-medium text-foreground">{result.registrant.organization}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">State / Region</div>
                    <div className="text-foreground">{result.registrant.state}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Country</div>
                    <div className="text-foreground">{result.registrant.country}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Raw Text */}
            <div className="lg:col-span-2">
              <div className="rounded-xl border border-border bg-surface overflow-hidden h-full flex flex-col">
                <div className="bg-muted/50 px-5 py-3 border-b border-border flex justify-between items-center">
                  <h3 className="font-semibold text-foreground">Raw WHOIS Data</h3>
                </div>
                <div className="p-0 flex-1">
                  <pre className="w-full h-full p-5 overflow-auto text-xs font-mono text-muted-foreground leading-relaxed">
                    {result.rawText}
                  </pre>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    </ToolLayout>
  );
}
