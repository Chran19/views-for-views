import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Percentage Calculator - Free Online Tool",
  description:
    "Calculate percentages easily — find X% of Y, percentage increase/decrease, and more. Free, no signup required.",
  keywords: ["percentage calculator", "percent calculator", "percentage increase", "discount calculator"],
};

export default function PercentageCalculatorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
