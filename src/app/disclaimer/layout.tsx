import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Disclaimer - Kaizer",
  description: "Read the disclaimer for Kaizer's tools, calculators, and generators. Important information regarding the use of our educational and informational utilities.",
  alternates: {
    canonical: "https://kaizer.page/disclaimer",
  },
  openGraph: {
    title: "Disclaimer - Kaizer",
    description: "Read the disclaimer for Kaizer's tools, calculators, and generators. Important information regarding the use of our educational and informational utilities.",
    url: "https://kaizer.page/disclaimer",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Disclaimer - Kaizer",
    description: "Read the disclaimer for Kaizer's tools, calculators, and generators.",
  }
};

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
