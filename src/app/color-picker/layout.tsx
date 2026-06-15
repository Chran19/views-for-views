import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Color Picker - Free Online Tool",
  description:
    "Pick colors and convert between HEX, RGB, and HSL formats. Generate color palettes and check contrast ratios. Free, no signup required.",
  keywords: ["color picker", "hex to rgb", "color converter", "color palette", "contrast checker"],
};

export default function ColorPickerLayout({ children }: { children: React.ReactNode }) {
  return children;
}
