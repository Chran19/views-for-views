import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Online Countdown Timer - Free Alarm Clock",
  description: "Set a free online countdown timer for your tasks, study sessions, or workouts. Rings a loud alarm when the time is up. Precise and runs in the background.",
  keywords: ["countdown timer", "online timer", "timer", "alarm clock", "countdown clock"],
  alternates: {
    canonical: "https://toolpilot.site/countdown-timer",
  },
  openGraph: {
    title: "Online Countdown Timer - Free Alarm Clock",
    description: "Set a free online countdown timer for your tasks, study sessions, or workouts. Rings a loud alarm when the time is up.",
    url: "https://toolpilot.site/countdown-timer",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Online Countdown Timer - Free Alarm Clock",
    description: "Set a free online countdown timer for your tasks, study sessions, or workouts. Rings a loud alarm when the time is up.",
  }
};

export default function CountdownTimerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Countdown Timer",
    "url": "https://toolpilot.site/countdown-timer",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Set a free online countdown timer for your tasks, study sessions, or workouts. Rings a loud alarm when the time is up. Precise and runs in the background.",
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
