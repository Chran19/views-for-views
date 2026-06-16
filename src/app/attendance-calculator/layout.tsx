import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Attendance Calculator - See How Many Classes You Can Skip",
  description: "Free online attendance calculator for students. Enter your current classes attended and your target percentage to find out exactly how many classes you can afford to skip or need to attend.",
  keywords: [
    "attendance calculator",
    "college attendance calculator",
    "how many classes can I skip",
    "75 attendance calculator",
    "student attendance tracker"
  ],
  alternates: {
    canonical: "https://toolpilot.site/attendance-calculator",
  },
  openGraph: {
    title: "Attendance Calculator - See How Many Classes You Can Skip",
    description: "Free online attendance calculator for students. Enter your current classes attended and your target percentage to find out exactly how many classes you can afford to skip or need to attend.",
    url: "https://toolpilot.site/attendance-calculator",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Attendance Calculator - See How Many Classes You Can Skip",
    description: "Free online attendance calculator for students. Enter your current classes attended and your target percentage to find out exactly how many classes you can afford to skip or need to attend.",
  }
};

export default function AttendanceCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Attendance Calculator",
    "url": "https://toolpilot.site/attendance-calculator",
    "applicationCategory": "EducationalApplication",
    "operatingSystem": "All",
    "description": "Free online attendance calculator for students. Enter your current classes attended and your target percentage to find out exactly how many classes you can afford to skip or need to attend.",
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
