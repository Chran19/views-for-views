import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Online Ruler - Free Screen Measurement Tool",
  description:
    "Measure objects on your screen with an accurate online ruler. Supports cm, inches with calibration. Free, no signup required.",
  keywords: ["online ruler", "screen ruler", "cm ruler", "inch ruler", "pixel ruler"],
};

export default function OnlineRulerLayout({ children }: { children: React.ReactNode }) {
  return children;
}
