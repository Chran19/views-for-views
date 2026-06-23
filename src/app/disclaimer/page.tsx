"use client";

import Link from "next/link";
import { AlertTriangle, Info, ShieldAlert, HeartPulse, Calculator } from "lucide-react";

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-20">
      <div className="mb-10 text-center">
        <h1 className="mb-4 text-4xl font-black tracking-tight text-foreground sm:text-5xl">
          Disclaimer
        </h1>
        <p className="text-lg text-muted-foreground">
          Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-10 text-foreground leading-relaxed space-y-8">
        
        <div className="flex items-start gap-4 p-4 rounded-xl bg-primary/10 border border-primary/20">
          <AlertTriangle className="w-6 h-6 text-primary shrink-0 mt-0.5" />
          <div>
             <h2 className="text-xl font-bold mb-2">1. General Information Only</h2>
             <p className="text-muted-foreground">
                All tools, calculators, generators, and content provided on Kaizer (kaizer.page) are for general informational and educational purposes only. While we strive to ensure the accuracy and reliability of our tools, we make no representations or warranties of any kind, express or implied, about the completeness, accuracy, reliability, suitability, or availability of the website or the information, products, services, or related graphics contained on the website for any purpose.
             </p>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <Calculator className="w-6 h-6 text-blue-500 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-xl font-bold mb-2">2. Financial & Mathematical Calculators</h2>
            <p className="text-muted-foreground">
              Calculators such as our Compound Interest Calculator, SIP Calculator, Loan Calculators, and similar financial tools provide <strong>estimates</strong> based on the data you input and standard mathematical formulas. They do not constitute financial, investment, or tax advice. You should consult with a qualified financial advisor before making any financial decisions. Kaizer assumes no liability for any financial losses or damages resulting from the use of our calculators.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <HeartPulse className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-xl font-bold mb-2">3. Health & Fitness Calculators</h2>
            <p className="text-muted-foreground">
              Health-related tools, including but not limited to the BMI Calculator or Calorie Calculators, are intended solely for educational purposes. They are not intended to be a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <ShieldAlert className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-xl font-bold mb-2">4. Developer & Security Tools</h2>
            <p className="text-muted-foreground">
              Tools such as Password Generators, Hash Generators, Encoding/Decoding utilities, and JSON formatters run entirely within your local browser. While we use standard algorithms (like crypto.getRandomValues) for security tools, you use these tools at your own risk. Kaizer is not responsible for any security breaches, data loss, or system vulnerabilities that may occur. We strongly advise using industry-standard enterprise solutions for highly sensitive production data.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <Info className="w-6 h-6 text-purple-500 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-xl font-bold mb-2">5. No Liability</h2>
            <p className="text-muted-foreground mb-4">
              In no event will Kaizer, its developers, or its affiliates be liable for any loss or damage including without limitation, indirect or consequential loss or damage, or any loss or damage whatsoever arising from loss of data or profits arising out of, or in connection with, the use of this website.
            </p>
            <p className="text-muted-foreground">
              Any reliance you place on the tools and information provided is therefore strictly at your own risk.
            </p>
          </div>
        </div>

        <hr className="border-border" />

        <div className="bg-surface p-6 rounded-xl border border-border">
          <h2 className="text-xl font-bold mb-3">Questions?</h2>
          <p className="text-muted-foreground">
            If you have any questions or concerns regarding this disclaimer or any specific tool, please feel free to <Link href="/contact" className="text-primary hover:underline font-medium">Contact Us</Link> before using the tools.
          </p>
        </div>

      </div>
    </div>
  );
}
