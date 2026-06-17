import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Online Stopwatch - Free Timer with Laps | Kaizer",
  description: "A free, easy-to-use online stopwatch with split lap times. Perfect for sports, studying, workouts, and cooking. Precise to the millisecond.",
  keywords: ["online stopwatch", "stop watch", "timer", "lap timer", "digital stopwatch"],
  alternates: {
    canonical: "https://kaizer.page/stopwatch",
  },
  openGraph: {
    title: "Online Stopwatch - Free Timer with Laps | Kaizer",
    description: "A free, easy-to-use online stopwatch with split lap times. Perfect for sports, studying, workouts, and cooking.",
    url: "https://kaizer.page/stopwatch",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Online Stopwatch - Free Timer with Laps | Kaizer",
    description: "A free, easy-to-use online stopwatch with split lap times. Perfect for sports, studying, workouts, and cooking.",
  }
};

export default function StopwatchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Online Stopwatch",
    "url": "https://kaizer.page/stopwatch",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "A free, easy-to-use online stopwatch with split lap times. Perfect for sports, studying, workouts, and cooking. Precise to the millisecond.",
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
