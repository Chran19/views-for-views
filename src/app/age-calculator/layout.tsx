import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Age Calculator - Free Online Tool",
  description:
    "Calculate your exact age in years, months, and days. Find your next birthday countdown, day of birth, and zodiac sign. Free, no signup required.",
  keywords: [
    "age calculator",
    "birthday calculator",
    "how old am i",
    "date of birth calculator",
  ],
};

export default function AgeCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
