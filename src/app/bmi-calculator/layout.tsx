import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BMI Calculator - Free Online Tool",
  description:
    "Calculate your Body Mass Index (BMI) with metric or imperial units. Get your BMI category and healthy weight range. Free, no signup required.",
  keywords: [
    "bmi calculator",
    "body mass index",
    "weight calculator",
    "health calculator",
    "bmi chart",
  ],
};

export default function BmiCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
