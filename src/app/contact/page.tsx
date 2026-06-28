import React from "react";
import { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import { HelpCircle, Mail, MessageSquare, ShieldCheck, Zap, Heart, AlertCircle, Handshake, Code } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Us | Kaizer",
  description: "Get in touch with the Kaizer engineering team for support, custom tool requests, bug reports, partnerships, or general feedback.",
  alternates: {
    canonical: "https://kaizer.page/contact",
  },
};

export default function ContactPage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:py-20 space-y-16">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-6">
        <div className="inline-flex items-center justify-center p-4 rounded-3xl bg-primary/10 text-primary mb-2 shadow-sm border border-primary/20">
          <MessageSquare className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-black tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          Get in Touch
        </h1>
        <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed">
          Whether you have a brilliant idea for a new tool, discovered a logical bug, or just want to chat about web development, our inbox is always open. We read every single message.
        </p>
      </div>

      {/* Main Layout Grid */}
      <div className="grid lg:grid-cols-5 gap-12 items-start">
        
        {/* Left Column: Extensive Info & FAQs (Span 3) */}
        <div className="lg:col-span-3 space-y-12">
          
          <div className="space-y-6">
            <h2 className="text-3xl font-black text-foreground">How We Handle Support</h2>
            <div className="prose prose-sm sm:prose-base dark:prose-invert text-muted-foreground leading-loose">
              <p>
                Unlike massive tech conglomerates with automated ticketing systems and frustrating AI chatbots, Kaizer is maintained by a small, dedicated team of engineers who genuinely care about developer experience. When you send a message through our platform, it goes directly into our primary engineering Slack channel.
              </p>
              <p>
                We try our absolute best to respond to all legitimate inquiries within <strong>24 to 48 business hours</strong>. Please note that because Kaizer provides free, client-side tools, we do not offer dedicated phone support or enterprise-level SLAs (Service Level Agreements) at this time.
              </p>
            </div>
          </div>

          {/* Grid of Contact Categories */}
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl border border-border bg-card shadow-sm space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-fuchsia-500/10 text-fuchsia-500 border border-fuchsia-500/20">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-foreground">Feature Requests</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Missing a specific JSON formatter toggle? Need a niche cryptographic hash? Let us know! The majority of our roadmap is driven entirely by community requests.
              </p>
            </div>
            
            <div className="p-6 rounded-3xl border border-border bg-card shadow-sm space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-foreground">Bug & Security Reports</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                If you've found a logical error in a calculator or a UI glitch in Safari, please report it. If you've found a security vulnerability, reach out immediately so we can patch it.
              </p>
            </div>
            
            <div className="p-6 rounded-3xl border border-border bg-card shadow-sm space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-500 border border-sky-500/20">
                <Handshake className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-foreground">Partnerships & Media</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Interested in integrating Kaizer tools into your educational platform, or want to write an article about our client-side architecture? We're open to collaborations.
              </p>
            </div>

            <div className="p-6 rounded-3xl border border-border bg-card shadow-sm space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500 border border-rose-500/20">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-foreground">General Feedback</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Sometimes it's just nice to know our tools helped you save time. If Kaizer saved your day during a tight deadline, we'd love to hear your story!
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-3xl font-black text-foreground border-b border-border pb-4">Frequently Asked Questions</h2>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-primary" /> Can I hire your team for custom development?
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed pl-7">
                  Currently, our core engineering team is entirely focused on scaling and maintaining Kaizer. We are not accepting freelance or agency-style client contracts. However, if you are looking for enterprise licensing of our internal components, please reach out.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-primary" /> Is there a bug bounty program?
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed pl-7">
                  Because Kaizer operates on a strict, no-backend client-side model with zero user authentication or databases, traditional server vulnerabilities (like SQL injection) are inherently mitigated by our architecture. We do not currently offer financial bug bounties, but we will gladly credit security researchers on our site for disclosing valid client-side XSS or WASM exploits.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-primary" /> Do you have an API available?
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed pl-7">
                  Not at this time. Our tools are designed as interactive UI utilities that execute inside the browser, rather than traditional REST APIs. Building a high-volume public API would require massive server costs that contradict our free, client-side ethos. 
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Contact Form (Span 2) */}
        <div className="lg:col-span-2">
          <div className="sticky top-24 p-8 rounded-3xl border border-border bg-card/60 backdrop-blur-xl shadow-2xl">
            <h3 className="text-2xl font-black text-foreground mb-6">Send a Message</h3>
            
            {/* The actual functional contact form component */}
            <ContactForm />

            <div className="mt-8 pt-6 border-t border-border space-y-4">
              <p className="text-sm font-bold text-foreground">Direct Contact Alternative</p>
              <div className="flex flex-col gap-3">
                <a href="mailto:hello@kaizer.page" className="inline-flex items-center gap-3 p-4 rounded-xl border border-border bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground transition-all text-sm font-semibold group">
                  <Mail className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                  hello@kaizer.page
                </a>
                <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 p-4 rounded-xl border border-border bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground transition-all text-sm font-semibold group">
                  <Code className="w-5 h-5 text-foreground group-hover:scale-110 transition-transform" />
                  Open Source (Coming Soon)
                </a>
              </div>
            </div>
            
            <div className="mt-6 flex items-start gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <p className="text-xs leading-relaxed">
                Please do not include sensitive information like passwords, private API keys, or financial data in your contact form submission. We will never ask for them.
              </p>
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}
