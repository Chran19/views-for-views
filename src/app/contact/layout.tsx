import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us - Kaizer",
  description: "Get in touch with the Kaizer team for support, feedback, or inquiries.",
  alternates: {
    canonical: "https://kaizer.page/contact",
  },
  openGraph: {
    title: "Contact Us - Kaizer",
    description: "Get in touch with the Kaizer team for support, feedback, or inquiries.",
    url: "https://kaizer.page/contact",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Us - Kaizer",
    description: "Get in touch with the Kaizer team for support, feedback, or inquiries.",
  }
};

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
