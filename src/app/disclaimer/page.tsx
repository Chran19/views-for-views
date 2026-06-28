import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, Info, ShieldAlert, HeartPulse, Calculator, Clock, Scale, Bug, FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Disclaimer | Kaizer",
  description: "Read our comprehensive disclaimer regarding the accuracy, limitations, and general usage guidelines of Kaizer's online tools.",
  alternates: {
    canonical: "https://kaizer.page/disclaimer",
  },
};

export default function DisclaimerPage() {
  const cards = [
    {
      icon: <Calculator className="w-8 h-8 text-blue-500" />,
      border: "border-blue-500/20",
      bg: "bg-blue-500/5",
      title: "Financial & Mathematical Tools",
      desc: "Tools like our Compound Interest, SIP, Loan calculators, and currency converters provide general estimations based on standard, globally recognized math formulas. They do NOT constitute professional investment, tax, or financial advice. The outputs do not account for hidden banking fees, fluctuating inflation rates, or specific local tax brackets. Always verify calculations with a certified financial advisor before making real-world monetary commitments.",
    },
    {
      icon: <HeartPulse className="w-8 h-8 text-rose-500" />,
      border: "border-rose-500/20",
      bg: "bg-rose-500/5",
      title: "Health, Fitness & Biological Calculators",
      desc: "Our BMI, macro-nutrient, calorie, and lifestyle calculators are created purely for general educational and broad self-evaluation purposes. They do NOT replace a professional medical diagnosis, advice, or therapy. Human biology varies wildly, and generic algorithms cannot account for specific medical conditions. Consult a physician, registered dietitian, or medical professional for tailored health advice.",
    },
    {
      icon: <ShieldAlert className="w-8 h-8 text-amber-500" />,
      border: "border-amber-500/20",
      bg: "bg-amber-500/5",
      title: "Developer & Cryptographic Utilities",
      desc: "Hashers, encoders, formatters, and password generators operate fully on the client-side within your browser. While we utilize standard web cryptography APIs (like window.crypto), we make absolute zero security warranties. For production-sensitive credentials, bank-level encryption, and critical operations, utilize enterprise-grade offline solutions and dedicated hardware security modules.",
    },
  ];

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:py-20 space-y-16">
      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto space-y-6">
        <h1 className="text-4xl font-black tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          Comprehensive Legal Disclaimer
        </h1>
        <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed">
          It is crucial to understand the usage parameters, reliability limitations, and general advisory boundaries of our web utilities before incorporating them into your workflow.
        </p>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-muted text-muted-foreground text-sm font-bold border border-border">
          <Clock className="w-4 h-4" />
          Last Updated: June 2026
        </div>
      </div>

      {/* Main Container */}
      <div className="space-y-12">
        
        {/* Important general alert callout */}
        <div className="flex flex-col sm:flex-row gap-6 p-8 rounded-3xl border border-primary/30 bg-primary/10 shadow-sm items-start sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary/20 text-primary">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div className="space-y-3">
            <h2 className="text-2xl font-black text-foreground">1. General Information Purpose Only</h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              All tools, code templates, hash generators, visual calculators, text processors, and informational listings provided on Kaizer (kaizer.page) are meant strictly for <strong>general educational and utility purposes</strong>. While we painstakingly strive to maintain output precision by frequently reviewing our algorithms, we make no representations or warranties of any kind, express or implied, regarding the accuracy, suitability, availability, completeness, or error-free nature of the outputs generated.
            </p>
          </div>
        </div>

        {/* Categories Grid */}
        <div className="grid gap-8 md:grid-cols-3">
          {cards.map((c, i) => (
            <div key={i} className={`flex flex-col gap-6 p-8 rounded-3xl border ${c.border} ${c.bg} shadow-sm hover:shadow-lg transition-all duration-300`}>
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-card border border-border">
                {c.icon}
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-bold text-foreground">{c.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{c.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Deep Dive Legal Text Section */}
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-12">
            
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-foreground flex items-center gap-3 border-b border-border pb-3">
                <Scale className="w-6 h-6 text-indigo-500" /> 2. Limitation of Liability
              </h3>
              <div className="prose prose-sm sm:prose-base dark:prose-invert text-muted-foreground leading-loose">
                <p>
                  In no event shall Kaizer, its software maintainers, its network operators, contributors, or corporate affiliates be held liable for any loss, damage, server outages, negative impacts, data corruption, or financial downfalls arising out of or in connection with the usage of our website. 
                </p>
                <p>
                  This includes, without limitation, indirect or consequential loss or damage, or any loss or damage whatsoever arising from loss of data or profits arising out of, or in connection with, the use of this website. Any reliance you place on the outputs generated—whether it be a minified CSS file, a generated QR code, or a calculated hash—is strictly and irrevocably at your own risk.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-foreground flex items-center gap-3 border-b border-border pb-3">
                <Bug className="w-6 h-6 text-fuchsia-500" /> 3. Errors, Omissions & Bugs
              </h3>
              <div className="prose prose-sm sm:prose-base dark:prose-invert text-muted-foreground leading-loose">
                <p>
                  Software is inherently complex, and despite our rigorous testing pipelines, bugs and logical errors may exist within our tools. Web browsers also process JavaScript differently, which can sometimes lead to varying results across devices (e.g., Safari vs. Chrome). 
                </p>
                <p>
                  We do not guarantee that our tools will be entirely free from defects. Users are highly encouraged to independently verify critical outputs. If you discover a bug, an incorrect calculation, or a formatting error, we urge you to report it via our Contact page so our engineers can deploy a hotfix.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-foreground flex items-center gap-3 border-b border-border pb-3">
                <FileText className="w-6 h-6 text-emerald-500" /> 4. Fair Use & External Links
              </h3>
              <div className="prose prose-sm sm:prose-base dark:prose-invert text-muted-foreground leading-loose">
                <p>
                  Through this website, you may be able to link to other websites which are not under the control of Kaizer. We have no control over the nature, content, and availability of those external sites. The inclusion of any links does not necessarily imply a recommendation or endorse the views expressed within them.
                </p>
                <p>
                  Furthermore, any mention of third-party products, framework names (like React or Next.js), or open-source libraries is for informational and identification purposes only. Kaizer is an independent entity and is not directly affiliated with, endorsed by, or sponsored by the creators of these respective technologies unless explicitly stated otherwise.
                </p>
              </div>
            </div>

          </div>
          
          <div className="lg:col-span-1">
            <div className="sticky top-24 flex flex-col gap-6 p-8 rounded-3xl border border-border bg-card shadow-sm">
              <Info className="w-10 h-10 text-purple-500" />
              <div className="space-y-3">
                <h2 className="text-xl font-bold text-foreground">A Note on Client-Side Processing</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Most of our tools run directly in your browser. This means your device's RAM and CPU are responsible for the calculations. If your device crashes due to attempting to process a massively oversized file (e.g., a 2GB JSON file), Kaizer cannot be held responsible for the lost state of your browser.
                </p>
              </div>
              <div className="pt-6 border-t border-border mt-2 space-y-4">
                <h3 className="font-bold text-foreground text-sm">Need Clarification?</h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  If you need clarification about specific algorithms used in our tools, feel free to reach out to our engineering team.
                </p>
                <Link href="/contact" className="inline-flex w-full items-center justify-center gap-2 font-bold text-primary bg-primary/10 border border-primary/20 px-6 py-3 rounded-xl hover:bg-primary/20 hover:scale-105 transition-all no-underline">
                  Contact Support
                </Link>
              </div>
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}
