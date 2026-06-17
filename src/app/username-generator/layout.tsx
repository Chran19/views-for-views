import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Random Username Generator - Cool, Funny & Unique Names | Kaizer",
  description: "Free online username generator. Instantly create cool, funny, and unique usernames for gaming, social media, and apps. Customizable with numbers and separators.",
  keywords: [
    "username generator",
    "random username",
    "cool username ideas",
    "gaming names",
    "social media name generator",
    "funny username creator"
  ],
  alternates: {
    canonical: "https://kaizer.page/username-generator",
  },
  openGraph: {
    title: "Random Username Generator - Cool, Funny & Unique Names | Kaizer",
    description: "Free online username generator. Instantly create cool, funny, and unique usernames for gaming, social media, and apps. Customizable with numbers and separators.",
    url: "https://kaizer.page/username-generator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Random Username Generator - Cool, Funny & Unique Names | Kaizer",
    description: "Free online username generator. Instantly create cool, funny, and unique usernames for gaming, social media, and apps. Customizable with numbers and separators.",
  }
};

export default function UsernameGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Random Username Generator",
    "url": "https://kaizer.page/username-generator",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Free online username generator. Instantly create cool, funny, and unique usernames for gaming, social media, and apps. Customizable with numbers and separators.",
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
