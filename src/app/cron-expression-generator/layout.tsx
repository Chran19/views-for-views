import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CRON Expression Generator - Build & Test CRON Schedules | Kaizer",
  description: "A visual tool to build, explain, and validate cron schedule expressions for your background jobs. See human-readable descriptions and next execution dates.",
  keywords: [
    "cron generator",
    "cron expression",
    "crontab",
    "schedule job",
    "cron explainer"
  ],
  alternates: {
    canonical: "https://kaizer.page/cron-expression-generator",
  },
  openGraph: {
    title: "CRON Expression Generator - Build & Test CRON Schedules | Kaizer",
    description: "A visual tool to build, explain, and validate cron schedule expressions for your background jobs. See human-readable descriptions and next execution dates.",
    url: "https://kaizer.page/cron-expression-generator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "CRON Expression Generator - Build & Test CRON Schedules | Kaizer",
    description: "A visual tool to build, explain, and validate cron schedule expressions for your background jobs. See human-readable descriptions and next execution dates.",
  }
};

export default function CronGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "CRON Expression Generator",
    "url": "https://kaizer.page/cron-expression-generator",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "A visual tool to build, explain, and validate cron schedule expressions for your background jobs. See human-readable descriptions and next execution dates.",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
