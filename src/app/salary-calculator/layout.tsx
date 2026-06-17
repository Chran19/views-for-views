import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Salary Calculator - Convert Hourly, Daily, Monthly to Annual | Kaizer",
  description: "Convert between hourly, daily, weekly, monthly, and annual salaries instantly. Estimate your take-home pay and manage your income.",
  keywords: [
    "salary calculator",
    "hourly to salary",
    "annual income",
    "paycheck calculator",
    "wage calculator"
  ],
  alternates: {
    canonical: "https://kaizer.page/salary-calculator",
  },
  openGraph: {
    title: "Salary Calculator - Convert Hourly, Daily, Monthly to Annual | Kaizer",
    description: "Convert between hourly, daily, weekly, monthly, and annual salaries instantly. Estimate your take-home pay and manage your income.",
    url: "https://kaizer.page/salary-calculator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Salary Calculator - Convert Hourly, Daily, Monthly to Annual | Kaizer",
    description: "Convert between hourly, daily, weekly, monthly, and annual salaries instantly. Estimate your take-home pay and manage your income.",
  }
};

export default function SalaryCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Salary Calculator",
    "url": "https://kaizer.page/salary-calculator",
    "applicationCategory": "FinanceApplication",
    "operatingSystem": "All",
    "description": "Convert between hourly, daily, weekly, monthly, and annual salaries instantly. Estimate your take-home pay and manage your income.",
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
