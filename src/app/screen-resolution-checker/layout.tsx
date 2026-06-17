import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Screen Resolution Checker - Find Your Monitor Size Online | Kaizer",
  description: "Instantly check your exact screen resolution, viewport size, pixel ratio, and color depth for free online. No downloads required.",
  keywords: [
    "screen resolution checker",
    "what is my screen resolution",
    "viewport size checker",
    "monitor resolution test",
    "pixel ratio checker"
  ],
  openGraph: {
    title: "Screen Resolution Checker - Find Your Monitor Size Online | Kaizer",
    description: "Instantly check your exact screen resolution, viewport size, pixel ratio, and color depth for free online. No downloads required.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Screen Resolution Checker - Find Your Monitor Size Online | Kaizer",
    description: "Instantly check your exact screen resolution, viewport size, pixel ratio, and color depth for free online. No downloads required.",
  },
};

export default function ScreenResolutionLayout({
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
            "name": "Screen Resolution Checker",
            "url": "https://toolpilot.ai/screen-resolution-checker",
            "applicationCategory": "UtilityApplication",
            "operatingSystem": "All",
            "description": "Instantly check your exact screen resolution, viewport size, pixel ratio, and color depth for free online. No downloads required.",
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
