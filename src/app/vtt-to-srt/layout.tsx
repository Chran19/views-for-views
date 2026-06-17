import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "VTT to SRT Converter - Convert Subtitles Online Free | Kaizer",
  description: "Convert WebVTT subtitle files (.vtt) to standard SubRip (.srt) format instantly right in your browser.",
  keywords: [
    "vtt to srt",
    "subtitle converter",
    "webvtt to subrip",
    "convert vtt",
    "free subtitle converter"
  ],
  alternates: {
    canonical: "https://kaizer.page/vtt-to-srt",
  },
  openGraph: {
    title: "VTT to SRT Converter - Convert Subtitles Online Free | Kaizer",
    description: "Convert WebVTT subtitle files (.vtt) to standard SubRip (.srt) format instantly right in your browser.",
    url: "https://kaizer.page/vtt-to-srt",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "VTT to SRT Converter - Convert Subtitles Online Free | Kaizer",
    description: "Convert WebVTT subtitle files (.vtt) to standard SubRip (.srt) format instantly right in your browser.",
  }
};

export default function VttToSrtLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "VTT to SRT Converter",
    "url": "https://kaizer.page/vtt-to-srt",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Convert WebVTT subtitle files (.vtt) to standard SubRip (.srt) format instantly right in your browser.",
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
