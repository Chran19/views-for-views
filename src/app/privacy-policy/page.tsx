import React from "react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Kaizer",
  description: "Read our privacy policy to understand how Kaizer handles your data securely and privately.",
  alternates: {
    canonical: "https://kaizer.page/privacy-policy",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-3xl border border-border bg-card p-8 sm:p-12 shadow-sm prose prose-neutral dark:prose-invert max-w-none">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Privacy Policy</h1>
        <p className="text-muted-foreground mb-8">Last Updated: January 2026</p>

        <p>
          At Kaizer ("we", "us", "our"), we respect your privacy and are committed to protecting it. This Privacy Policy explains what data we collect, how it is used, and how we ensure your security when you use our website (kaizer.page).
        </p>

        <h2>1. Client-Side Processing (Zero Data Retention)</h2>
        <p>
          We are proud to state that the vast majority of our tools operate <strong>entirely within your web browser (client-side)</strong>.
        </p>
        <ul>
          <li>When you format JSON, generate a password, compress an image, or convert files using our tools, the data is processed locally on your device.</li>
          <li><strong>We do not upload, store, or transmit your files, text, or inputs to our servers.</strong></li>
          <li>Once you close the browser tab, your processed data is gone permanently.</li>
        </ul>

        <h2>2. Information We Collect</h2>
        <p>
          While we do not collect your tool inputs, we do use standard analytics services to understand how our website is used.
        </p>
        <ul>
          <li><strong>Usage Data:</strong> Pages visited, time spent on pages, and referring sites.</li>
          <li><strong>Device Data:</strong> Browser type, operating system, and general location (country/city level).</li>
        </ul>
        <p>This data is collected securely via our analytics providers (such as Google Analytics) and contains no personally identifiable information (PII).</p>

        <h2>3. Cookies</h2>
        <p>
          We use cookies to enhance your experience. Cookies are small text files stored on your device. We use them for:
        </p>
        <ul>
          <li>Remembering your preferences (e.g., dark mode/light mode).</li>
          <li>Analyzing website traffic and usage patterns.</li>
        </ul>
        <p>You can choose to disable cookies through your browser settings, though some minor features (like theme toggling) may not function properly.</p>

        <h2>4. Third-Party Links</h2>
        <p>
          Our website may contain links to external sites that are not operated by us. Please be aware that we have no control over the content and practices of these sites and cannot accept responsibility or liability for their respective privacy policies.
        </p>

        <h2>5. Children's Privacy</h2>
        <p>
          Our services are not directed to individuals under the age of 13. We do not knowingly collect personal information from children under 13.
        </p>

        <h2>6. Changes to This Policy</h2>
        <p>
          We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last Updated" date at the top.
        </p>

        <h2>7. Contact Us</h2>
        <p>
          If you have any questions or concerns about this Privacy Policy, please contact us at:
          <br />
          <a href="mailto:privacy@kaizer.page" className="text-primary hover:underline">privacy@kaizer.page</a>
        </p>
      </div>
    </main>
  );
}
