import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us - Kaizer",
  description: "Learn more about Kaizer, our mission, and the team behind the tools.",
  alternates: {
    canonical: "https://kaizer.page/about",
  },
  openGraph: {
    title: "About Us - Kaizer",
    description: "Learn more about Kaizer, our mission, and the team behind the tools.",
    url: "https://kaizer.page/about",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "About Us - Kaizer",
    description: "Learn more about Kaizer, our mission, and the team behind the tools.",
  }
};

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
