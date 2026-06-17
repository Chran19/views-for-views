import React from "react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | Kaizer",
  description: "Learn more about Kaizer, our mission, and why we provide 50+ free online developer and SEO tools.",
  alternates: {
    canonical: "https://kaizer.page/about",
  },
};

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-3xl border border-border bg-card p-8 sm:p-12 shadow-sm prose prose-neutral dark:prose-invert max-w-none">
        <h1 className="text-4xl font-bold tracking-tight mb-6">About Kaizer</h1>
        <p className="text-xl text-muted-foreground mb-8">
          Kaizer is a premium suite of free, fast, and secure online tools designed to make your everyday digital tasks easier.
        </p>

        <h2>Our Mission</h2>
        <p>
          We believe that powerful utility tools shouldn't be locked behind paywalls, subscription models, or bloated websites filled with intrusive ads. Our mission is to provide developers, designers, marketers, and everyday users with a clean, lightning-fast platform where they can get things done instantly.
        </p>

        <h2>Why Choose Kaizer?</h2>
        <ul>
          <li><strong>100% Free:</strong> No hidden fees, no premium tiers.</li>
          <li><strong>Privacy First:</strong> The vast majority of our tools process data entirely within your browser (client-side). We don't store your sensitive text, images, or code on our servers.</li>
          <li><strong>Premium Design:</strong> We care about user experience. Our tools are built with a beautiful, modern aesthetic that feels like a high-end application.</li>
          <li><strong>Lightning Fast:</strong> Built on modern web technologies, Kaizer loads instantly and works flawlessly across desktop and mobile devices.</li>
        </ul>

        <h2>The Technology</h2>
        <p>
          Kaizer is built with modern, cutting-edge web technologies to ensure maximum performance and security:
        </p>
        <ul>
          <li>Next.js App Router for optimal rendering and routing</li>
          <li>React for highly interactive client-side tool logic</li>
          <li>Tailwind CSS for a fluid, responsive, and accessible UI</li>
          <li>Edge Network Deployment for low-latency access globally</li>
        </ul>

        <h2>Get in Touch</h2>
        <p>
          Have a suggestion for a new tool? Found a bug? Just want to say hi? <br />
          Feel free to reach out to us via our <a href="/contact" className="text-primary hover:underline">Contact Page</a>.
        </p>

        <p className="text-sm text-muted-foreground mt-12 pt-6 border-t border-border">
          Last updated: January 2026
        </p>
      </div>
    </main>
  );
}
