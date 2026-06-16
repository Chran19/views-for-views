import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Working Days Calculator - Business Days Between Dates",
  description: "Free online working days calculator. Quickly find the number of business days between two dates, excluding weekends (Saturdays and Sundays).",
  keywords: [
    "working days calculator",
    "business days calculator",
    "days between dates excluding weekends",
    "work days calculator",
    "calculate business days online"
  ],
  alternates: {
    canonical: "https://toolpilot.site/working-days",
  },
  openGraph: {
    title: "Working Days Calculator - Business Days Between Dates",
    description: "Free online working days calculator. Quickly find the number of business days between two dates, excluding weekends (Saturdays and Sundays).",
    url: "https://toolpilot.site/working-days",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Working Days Calculator - Business Days Between Dates",
    description: "Free online working days calculator. Quickly find the number of business days between two dates, excluding weekends (Saturdays and Sundays).",
  }
};

export default function WorkingDaysLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Working Days Calculator",
    "url": "https://toolpilot.site/working-days",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Free online working days calculator. Quickly find the number of business days between two dates, excluding weekends (Saturdays and Sundays).",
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
