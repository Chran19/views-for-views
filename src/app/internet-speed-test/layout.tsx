import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Internet Speed Test - Check Your Download Speed Online | Kaizer",
  description: "Free online Internet Speed Test. Instantly check your Wi-Fi or cellular download speed in Mbps directly from your browser. No apps required.",
  keywords: [
    "internet speed test",
    "wifi speed test",
    "download speed checker",
    "bandwidth test",
    "check my internet speed"
  ],
  openGraph: {
    title: "Internet Speed Test - Check Your Download Speed Online | Kaizer",
    description: "Free online Internet Speed Test. Instantly check your Wi-Fi or cellular download speed in Mbps directly from your browser. No apps required.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Internet Speed Test - Check Your Download Speed Online | Kaizer",
    description: "Free online Internet Speed Test. Instantly check your Wi-Fi or cellular download speed in Mbps directly from your browser. No apps required.",
  },
};

export default function InternetSpeedTestLayout({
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
            "name": "Internet Speed Test",
            "url": "https://toolpilot.ai/internet-speed-test",
            "applicationCategory": "UtilityApplication",
            "operatingSystem": "All",
            "description": "Free online Internet Speed Test. Instantly check your Wi-Fi or cellular download speed in Mbps directly from your browser. No apps required.",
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
