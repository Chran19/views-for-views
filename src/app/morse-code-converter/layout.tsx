import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Morse Code Converter - Translate & Play Audio Beeps | Kaizer",
  description: "Free online Morse Code Translator. Instantly convert text to morse code or decode morse back to English. Play the morse code with audio beeps!",
  keywords: [
    "morse code converter",
    "morse code translator",
    "text to morse code",
    "play morse code audio",
    "morse code decoder"
  ],
  openGraph: {
    title: "Morse Code Converter - Translate & Play Audio Beeps | Kaizer",
    description: "Free online Morse Code Translator. Instantly convert text to morse code or decode morse back to English. Play the morse code with audio beeps!",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Morse Code Converter - Translate & Play Audio Beeps | Kaizer",
    description: "Free online Morse Code Translator. Instantly convert text to morse code or decode morse back to English. Play the morse code with audio beeps!",
  },
};

export default function MorseCodeConverterLayout({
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
            "name": "Morse Code Converter",
            "url": "https://toolpilot.ai/morse-code-converter",
            "applicationCategory": "UtilityApplication",
            "operatingSystem": "All",
            "description": "Free online Morse Code Translator. Instantly convert text to morse code or decode morse back to English. Play the morse code with audio beeps!",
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
