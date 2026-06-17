import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Binary Converter - Text to Binary & Binary to Text Translation | Kaizer",
  description: "Free online Binary Converter. Instantly translate regular text into binary code (0s and 1s) or decode binary back into readable text.",
  keywords: [
    "binary converter",
    "text to binary",
    "binary to text",
    "binary translator",
    "binary code converter",
    "0101 translator"
  ],
  openGraph: {
    title: "Binary Converter - Text to Binary & Binary to Text Translation | Kaizer",
    description: "Free online Binary Converter. Instantly translate regular text into binary code (0s and 1s) or decode binary back into readable text.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Binary Converter - Text to Binary & Binary to Text Translation | Kaizer",
    description: "Free online Binary Converter. Instantly translate regular text into binary code (0s and 1s) or decode binary back into readable text.",
  },
};

export default function BinaryConverterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "Binary Converter",
            "url": "https://toolpilot.ai/binary-converter",
            "applicationCategory": "UtilityApplication",
            "operatingSystem": "All",
            "description": "Free online Binary Converter. Instantly translate regular text into binary code (0s and 1s) or decode binary back into readable text.",
            "offers": {
              "@type": "Offer",
              "price": "0.00",
              "priceCurrency": "USD"
            }
          })
        }}
      />
    </>
  );
}
