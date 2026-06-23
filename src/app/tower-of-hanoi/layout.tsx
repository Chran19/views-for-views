import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tower of Hanoi - Free Online Tool",
  description: "Solve the classic mathematical puzzle. Move the entire stack of disks to the last peg.",
  keywords: ["tower of hanoi","game","puzzle","logic","math"],
  alternates: {
    canonical: "https://kaizer.page/tower-of-hanoi",
  },
  openGraph: {
    title: "Tower of Hanoi - Free Online Tool",
    description: "Solve the classic mathematical puzzle. Move the entire stack of disks to the last peg.",
    url: "https://kaizer.page/tower-of-hanoi",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tower of Hanoi - Free Online Tool",
    description: "Solve the classic mathematical puzzle. Move the entire stack of disks to the last peg.",
  }
};

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "Tower of Hanoi",
  "url": "https://kaizer.page/tower-of-hanoi",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Solve the classic mathematical puzzle. Move the entire stack of disks to the last peg.",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD"
  }
};

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
