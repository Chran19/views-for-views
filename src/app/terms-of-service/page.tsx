import React from "react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | Kaizer",
  description: "Read the Terms of Service for using Kaizer's free online tools.",
  alternates: {
    canonical: "https://kaizer.page/terms-of-service",
  },
};

export default function TermsOfServicePage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-3xl border border-border bg-card p-8 sm:p-12 shadow-sm prose prose-neutral dark:prose-invert max-w-none">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Terms of Service</h1>
        <p className="text-muted-foreground mb-8">Last Updated: January 2026</p>

        <p>
          Welcome to Kaizer! By accessing or using our website (kaizer.page) and our suite of online tools, you agree to comply with and be bound by the following Terms of Service. Please read them carefully.
        </p>

        <h2>1. Acceptance of Terms</h2>
        <p>
          By using our services, you agree to these Terms. If you do not agree to any part of these Terms, you may not access or use the website.
        </p>

        <h2>2. Description of Service</h2>
        <p>
          Kaizer provides a collection of free, web-based utility tools for developers, designers, and general users (the "Service"). We reserve the right to modify, suspend, or discontinue the Service at any time without prior notice.
        </p>

        <h2>3. Acceptable Use</h2>
        <p>You agree not to use the Service to:</p>
        <ul>
          <li>Violate any local, state, national, or international law.</li>
          <li>Attempt to interfere with or disrupt the website's infrastructure, servers, or networks.</li>
          <li>Use automated scripts, bots, or scrapers to access the website in a way that places undue burden on our systems.</li>
          <li>Engage in any activity that could harm, disable, or impair the website.</li>
        </ul>

        <h2>4. Disclaimer of Warranties</h2>
        <p>
          The Service is provided on an "AS IS" and "AS AVAILABLE" basis. Kaizer makes no representations or warranties of any kind, express or implied, regarding the operation of the website, the accuracy of the tools, or the information provided.
        </p>
        <p>
          <strong>Specifically for generators and calculators:</strong> You use the outputs at your own risk. While we strive for accuracy, we cannot guarantee that outputs (such as generated code, financial calculations, or hashed passwords) are perfectly error-free or suitable for critical production environments without your own independent verification.
        </p>

        <h2>5. Limitation of Liability</h2>
        <p>
          In no event shall Kaizer, its founders, or affiliates be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from:
        </p>
        <ul>
          <li>Your access to or use of or inability to access or use the Service.</li>
          <li>Any conduct or content of any third party on the Service.</li>
          <li>Any content obtained from the Service.</li>
        </ul>

        <h2>6. Intellectual Property</h2>
        <p>
          The design, logos, layout, and original content on Kaizer are the intellectual property of Kaizer. You may not copy, reproduce, or redistribute our proprietary code or designs without explicit permission.
        </p>

        <h2>7. Links to Other Web Sites</h2>
        <p>
          Our Service may contain links to third-party web sites or services that are not owned or controlled by Kaizer. We have no control over, and assume no responsibility for, the content, privacy policies, or practices of any third party web sites or services.
        </p>

        <h2>8. Changes</h2>
        <p>
          We reserve the right, at our sole discretion, to modify or replace these Terms at any time. By continuing to access or use our Service after those revisions become effective, you agree to be bound by the revised terms.
        </p>

        <h2>9. Contact Us</h2>
        <p>
          If you have any questions about these Terms, please contact us at <a href="mailto:legal@kaizer.page" className="text-primary hover:underline">legal@kaizer.page</a>.
        </p>
      </div>
    </main>
  );
}
