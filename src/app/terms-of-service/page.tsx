import React from "react";
import { Metadata } from "next";
import { Scale, ShieldAlert, Gavel, HelpCircle, FileText, Ban, AlertTriangle, BookOpen, Clock, Building, UserX } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service | Kaizer",
  description: "Read the comprehensive Terms of Service for using Kaizer's free online tools, developer utilities, and calculators.",
  alternates: {
    canonical: "https://kaizer.page/terms-of-service",
  },
};

export default function TermsOfServicePage() {
  const provisions = [
    {
      icon: <Scale className="w-6 h-6 text-indigo-500" />,
      title: "1. Acceptance of Terms",
      desc: "By accessing kaizer.page and utilizing our suite of tools, you implicitly agree to comply with and be bound by these Terms of Service in their entirety. If you disagree, please stop using the website immediately.",
    },
    {
      icon: <FileText className="w-6 h-6 text-emerald-500" />,
      title: "2. Description of Service",
      desc: "Kaizer provides free, client-side online utility tools. We reserve the absolute right to alter, update, or deprecate any tools, pages, or features at any time without prior individual notice.",
    },
    {
      icon: <Ban className="w-6 h-6 text-rose-500" />,
      title: "3. Prohibited Conduct",
      desc: "You must not use our site for malicious operations, automated scraper bots that overload our servers, reverse-engineering our compiled WASM, or violating any local, national, or international regulations.",
    },
  ];

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:py-20 space-y-16">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-6">
        <h1 className="text-4xl font-black tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          Terms of Service
        </h1>
        <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed">
          Please carefully review the regulations, conditions, and legal terms that govern your access to the Kaizer suite of tools and services.
        </p>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-muted text-muted-foreground text-sm font-bold border border-border">
          <Clock className="w-4 h-4" />
          Last Updated: June 2026
        </div>
      </div>

      {/* Quick Summary Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        {provisions.map((p, i) => (
          <div key={i} className="flex flex-col gap-4 p-6 rounded-3xl border border-border bg-card shadow-sm hover:border-primary/30 hover:shadow-lg transition-all duration-300">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted border border-border">
              {p.icon}
            </div>
            <h3 className="text-lg font-bold text-foreground">{p.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{p.desc}</p>
          </div>
        ))}
      </div>

      {/* Styled Callout Box for Disclaimer of Warranties */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 p-8 rounded-3xl border border-amber-500/30 bg-amber-500/10 shadow-sm">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-500">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h4 className="text-xl font-bold text-amber-900 dark:text-amber-500">Important Disclaimer of Warranties</h4>
          <p className="text-sm sm:text-base text-amber-800/80 dark:text-amber-200/70 leading-relaxed">
            Kaizer tools are provided on an &quot;AS IS&quot; and &quot;AS AVAILABLE&quot; basis. We offer zero warranties regarding output precision, reliability, or security. Use generated passwords, financial estimations, compiled codes, and processed output strings entirely at your own absolute risk.
          </p>
        </div>
      </div>

      {/* Comprehensive Legal Text Sections */}
      <div className="space-y-12">
        <div className="prose prose-sm sm:prose-base dark:prose-invert text-muted-foreground leading-loose max-w-none">
          
          <h2 className="text-2xl sm:text-3xl font-black text-foreground border-b border-border pb-4 mt-12 mb-6 flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-primary" /> 4. Detailed Terms of Usage
          </h2>
          <p>
            Welcome to Kaizer. By continuing to browse and use this website, you are agreeing to comply with and be bound by the following terms and conditions of use, which together with our Privacy Policy and Disclaimer govern Kaizer's relationship with you in relation to this website. If you disagree with any part of these terms and conditions, you must not use our website.
          </p>
          <p>
            The term 'Kaizer' or 'us' or 'we' refers to the owner of the website. The term 'you' refers to the user or viewer of our website.
          </p>
          <p>
            The use of this website is subject to the following general terms of use: The content of the pages of this website is for your general information and utility only. It is subject to change without notice.
          </p>

          <h3 className="text-xl sm:text-2xl font-bold text-foreground mt-8 mb-4 flex items-center gap-2">
            <UserX className="w-5 h-5 text-indigo-500" /> 4.1 No Account Requirement & User Independence
          </h3>
          <p>
            Kaizer operates on a strictly account-less paradigm. We do not require, nor do we offer, user registration. Because you do not hold an account with us, we cannot suspend, ban, or terminate an account that does not exist. However, we maintain the right to block specific IP addresses or network ranges (such as known VPN endpoints or datacenters) if we detect malicious activity, automated scraping, or attempts to overwhelm our edge network via Distributed Denial of Service (DDoS) attacks.
          </p>
          <p>
            Because there are no accounts, any localized data saved in your browser (via LocalStorage or IndexedDB) is your sole responsibility. We cannot recover lost preferences, saved color themes, or locally cached tool inputs if you clear your browser cache or switch devices.
          </p>

          <h3 className="text-xl sm:text-2xl font-bold text-foreground mt-8 mb-4 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-emerald-500" /> 4.2 Intellectual Property Rights
          </h3>
          <p>
            This website contains material which is owned by or licensed to us. This material includes, but is not limited to, the design, layout, look, appearance, graphics, custom algorithms, and specific tool source codes. Reproduction is strictly prohibited other than in accordance with the copyright notice, which forms part of these terms and conditions.
          </p>
          <p>
            All trademarks reproduced in this website, which are not the property of, or licensed to the operator, are acknowledged on the website. You may not scrape our HTML/CSS structures to create duplicate 'clone' websites, nor may you extract our compiled WebAssembly modules for use in your own commercial applications without explicit written permission.
          </p>
          
          <h3 className="text-xl sm:text-2xl font-bold text-foreground mt-8 mb-4 flex items-center gap-2">
            <Gavel className="w-5 h-5 text-rose-500" /> 4.3 Indemnification
          </h3>
          <p>
            You agree to indemnify, defend and hold harmless Kaizer, its officers, directors, employees, agents and third parties, for any losses, costs, liabilities and expenses (including reasonable attorney's fees) relating to or arising out of your use of or inability to use the Site or services, any user postings made by you, your violation of any terms of this Agreement or your violation of any rights of a third party, or your violation of any applicable laws, rules or regulations.
          </p>

          <h3 className="text-xl sm:text-2xl font-bold text-foreground mt-8 mb-4 flex items-center gap-2">
            <Building className="w-5 h-5 text-sky-500" /> 4.4 Acceptable Use Policy
          </h3>
          <p>
            Our tools are designed to facilitate productivity for developers, designers, and general users. However, you must not use our services to:
          </p>
          <ul className="list-disc pl-6 space-y-2 mt-4">
            <li>Generate hashes or decrypt data for illegal purposes or unauthorized penetration testing against third-party systems without consent.</li>
            <li>Use our URL encoding/decoding tools to obfuscate malicious links intended for phishing campaigns.</li>
            <li>Utilize automated scripts to continuously ping our APIs or static assets, thereby degrading the performance of the site for legitimate human users.</li>
            <li>Embed Kaizer tools within an iframe on a heavily monetized, spam-oriented website.</li>
          </ul>

          <h3 className="text-xl sm:text-2xl font-bold text-foreground mt-8 mb-4 flex items-center gap-2">
            <Scale className="w-5 h-5 text-fuchsia-500" /> 4.5 Severability
          </h3>
          <p>
            If any provision of these Terms of Service is determined to be unlawful, void, or unenforceable, such provision shall nonetheless be enforceable to the fullest extent permitted by applicable law, and the unenforceable portion shall be deemed to be severed from these Terms of Service. Such determination shall not affect the validity and enforceability of any other remaining provisions.
          </p>

          <h3 className="text-xl sm:text-2xl font-bold text-foreground mt-8 mb-4 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-amber-500" /> 4.6 Outer Links & Modifying Terms
          </h3>
          <p>
            From time to time, this website may also include links to other websites. These links are provided for your convenience to provide further information. They do not signify that we endorse the website(s). We have no responsibility for the content of the linked website(s).
          </p>
          <p>
            We frequently update tools and refine layouts. We reserve the absolute right to modify these Terms of Service at any time. Your continued use of the platform indicates explicit consent to the modified terms. It is your responsibility to check this page periodically for changes.
          </p>

        </div>
      </div>

      {/* Footer Contact Help */}
      <div className="mt-16 p-8 sm:p-12 rounded-3xl bg-card border border-border text-center max-w-3xl mx-auto shadow-sm">
        <h4 className="text-2xl font-black text-foreground mb-4">Legal Inquiries?</h4>
        <p className="text-sm sm:text-base text-muted-foreground mb-8 leading-relaxed">
          For formal questions, DMCA takedown requests, or inquiries regarding our Terms of Service and acceptable use policies, please contact our legal team at:
        </p>
        <a href="mailto:legal@kaizer.page" className="inline-flex items-center gap-2 text-sm font-bold text-primary bg-primary/10 border border-primary/20 px-8 py-4 rounded-xl hover:bg-primary/20 hover:scale-105 transition-all">
          legal@kaizer.page
        </a>
      </div>
    </main>
  );
}
