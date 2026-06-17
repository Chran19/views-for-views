import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Screen Size Checker - Detect Monitor Size in Inches | Kaizer",
  description: "Free online Screen Size Checker. Calculate your monitor's physical dimensions in inches and centimeters, plus detect exact PPI and diagonal length.",
  keywords: [
    "screen size checker",
    "what size is my monitor",
    "monitor size calculator",
    "screen inches detector",
    "physical screen dimensions"
  ],
  openGraph: {
    title: "Screen Size Checker - Detect Monitor Size in Inches | Kaizer",
    description: "Free online Screen Size Checker. Calculate your monitor's physical dimensions in inches and centimeters, plus detect exact PPI and diagonal length.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Screen Size Checker - Detect Monitor Size in Inches | Kaizer",
    description: "Free online Screen Size Checker. Calculate your monitor's physical dimensions in inches and centimeters, plus detect exact PPI and diagonal length.",
  },
};

export default function ScreenSizeCheckerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "Screen Size Checker",
            "url": "https://toolpilot.ai/screen-size-checker",
            "applicationCategory": "UtilityApplication",
            "operatingSystem": "All",
            "description": "Free online Screen Size Checker. Calculate your monitor's physical dimensions in inches and centimeters, plus detect exact PPI and diagonal length.",
            "offers": {
              "@type": "Offer",
              "price": "0.00",
              "priceCurrency": "USD"
            }
          })
        }}
      />
    </>
  );
}
