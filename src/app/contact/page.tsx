import React from "react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us | Kaizer",
  description: "Get in touch with the Kaizer team for support, tool requests, or feedback.",
  alternates: {
    canonical: "https://kaizer.page/contact",
  },
};

export default function ContactPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-3xl border border-border bg-card p-8 sm:p-12 shadow-sm">
        <h1 className="text-4xl font-bold tracking-tight mb-4">Contact Us</h1>
        <p className="text-lg text-muted-foreground mb-10">
          We'd love to hear from you. Whether you have a question, feature request, or just want to report a bug, use the information below to get in touch.
        </p>

        <div className="grid gap-8 sm:grid-cols-2">
          
          <div className="rounded-2xl border border-border bg-surface p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-2">Email Us</h3>
            <p className="text-muted-foreground mb-4">For general inquiries and support.</p>
            <a href="mailto:support@kaizer.page" className="text-primary font-medium hover:underline">
              support@kaizer.page
            </a>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-2">Social Media</h3>
            <p className="text-muted-foreground mb-4">Follow us for updates and new tools.</p>
            <a href="#" className="text-primary font-medium hover:underline block">
              @KaizerTools on X (Twitter)
            </a>
          </div>

        </div>

        <div className="mt-12 p-6 rounded-2xl bg-muted/50 border border-border">
          <h3 className="font-semibold mb-2">Request a Tool</h3>
          <p className="text-sm text-muted-foreground">
            Don't see a tool you need? Send us an email with the subject line <strong>"Tool Request"</strong> and explain what you're looking for. We add new tools to Kaizer regularly based on user feedback!
          </p>
        </div>
        
      </div>
    </main>
  );
}
