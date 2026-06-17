import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cryptocurrency Converter - Live Crypto to Fiat Exchange Rates",
  description: "Convert between various cryptocurrencies (Bitcoin, Ethereum, etc.) and fiat currencies instantly using live market rates.",
  keywords: [
    "crypto converter",
    "bitcoin price",
    "exchange rate",
    "cryptocurrency",
    "crypto to fiat"
  ],
  alternates: {
    canonical: "https://toolpilot.site/crypto-converter",
  },
  openGraph: {
    title: "Cryptocurrency Converter - Live Crypto to Fiat Exchange Rates",
    description: "Convert between various cryptocurrencies (Bitcoin, Ethereum, etc.) and fiat currencies instantly using live market rates.",
    url: "https://toolpilot.site/crypto-converter",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cryptocurrency Converter - Live Crypto to Fiat Exchange Rates",
    description: "Convert between various cryptocurrencies (Bitcoin, Ethereum, etc.) and fiat currencies instantly using live market rates.",
  }
};

export default function CryptoConverterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Cryptocurrency Converter",
    "url": "https://toolpilot.site/crypto-converter",
    "applicationCategory": "FinanceApplication",
    "operatingSystem": "All",
    "description": "Convert between various cryptocurrencies (Bitcoin, Ethereum, etc.) and fiat currencies instantly using live market rates.",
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
