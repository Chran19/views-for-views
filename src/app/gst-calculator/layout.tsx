import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "GST Calculator - Add or Remove Goods and Services Tax | Kaizer",
  description: "Calculate Goods and Services Tax (GST) easily. Add or remove GST from your product prices in a single click. Find net, gross, and tax amounts instantly.",
  keywords: [
    "gst calculator",
    "tax calculator",
    "add gst",
    "remove gst",
    "gst inclusive",
    "gst exclusive"
  ],
  alternates: {
    canonical: "https://kaizer.page/gst-calculator",
  },
  openGraph: {
    title: "GST Calculator - Add or Remove Goods and Services Tax | Kaizer",
    description: "Calculate Goods and Services Tax (GST) easily. Add or remove GST from your product prices in a single click. Find net, gross, and tax amounts instantly.",
    url: "https://kaizer.page/gst-calculator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "GST Calculator - Add or Remove Goods and Services Tax | Kaizer",
    description: "Calculate Goods and Services Tax (GST) easily. Add or remove GST from your product prices in a single click. Find net, gross, and tax amounts instantly.",
  }
};

export default function GstCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "GST Calculator",
    "url": "https://kaizer.page/gst-calculator",
    "applicationCategory": "FinanceApplication",
    "operatingSystem": "All",
    "description": "Calculate Goods and Services Tax (GST) easily. Add or remove GST from your product prices in a single click. Find net, gross, and tax amounts instantly.",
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
