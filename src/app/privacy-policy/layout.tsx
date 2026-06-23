import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy - Kaizer",
  description: "Read our privacy policy to understand how Kaizer protects your data.",
  alternates: {
    canonical: "https://kaizer.page/privacy-policy",
  },
  openGraph: {
    title: "Privacy Policy - Kaizer",
    description: "Read our privacy policy to understand how Kaizer protects your data.",
    url: "https://kaizer.page/privacy-policy",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy - Kaizer",
    description: "Read our privacy policy to understand how Kaizer protects your data.",
  }
};

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
