import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service - Kaizer",
  description: "Read the terms of service and conditions for using Kaizer tools.",
  alternates: {
    canonical: "https://kaizer.page/terms-of-service",
  },
  openGraph: {
    title: "Terms of Service - Kaizer",
    description: "Read the terms of service and conditions for using Kaizer tools.",
    url: "https://kaizer.page/terms-of-service",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms of Service - Kaizer",
    description: "Read the terms of service and conditions for using Kaizer tools.",
  }
};

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
