import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "GPA Calculator - Calculate College & High School GPA | Kaizer",
  description: "Free online GPA calculator. Easily calculate your semester GPA and cumulative CGPA. Add your classes, credits, and grades to see your academic standing instantly.",
  keywords: [
    "gpa calculator",
    "college gpa calculator",
    "high school gpa",
    "cgpa calculator",
    "grade point average",
    "semester gpa"
  ],
  alternates: {
    canonical: "https://kaizer.page/gpa-calculator",
  },
  openGraph: {
    title: "GPA Calculator - Calculate College & High School GPA | Kaizer",
    description: "Free online GPA calculator. Easily calculate your semester GPA and cumulative CGPA. Add your classes, credits, and grades to see your academic standing instantly.",
    url: "https://kaizer.page/gpa-calculator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "GPA Calculator - Calculate College & High School GPA | Kaizer",
    description: "Free online GPA calculator. Easily calculate your semester GPA and cumulative CGPA. Add your classes, credits, and grades to see your academic standing instantly.",
  }
};

export default function GpaCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "GPA Calculator",
    "url": "https://kaizer.page/gpa-calculator",
    "applicationCategory": "EducationalApplication",
    "operatingSystem": "All",
    "description": "Free online GPA calculator. Easily calculate your semester GPA and cumulative CGPA. Add your classes, credits, and grades to see your academic standing instantly.",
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
