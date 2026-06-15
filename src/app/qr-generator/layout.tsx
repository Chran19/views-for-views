import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "QR Code Generator - Free Online Tool",
  description:
    "Generate QR codes from any text or URL for free. Customize colors and size, download as PNG. Free, no signup required.",
  keywords: ["qr code generator", "qr generator", "qr code maker", "free qr code"],
};

export default function QrGeneratorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
