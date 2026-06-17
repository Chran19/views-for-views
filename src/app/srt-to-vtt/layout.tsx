import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SRT to VTT Converter - Convert Subtitles Online Free",
  description: "Convert SubRip subtitle files (.srt) to WebVTT (.vtt) format instantly for modern HTML5 video players.",
  keywords: [
    "srt to vtt",
    "subtitle converter",
    "subrip to webvtt",
    "convert srt",
    "html5 video subtitles"
  ],
  alternates: {
    canonical: "https://toolpilot.site/srt-to-vtt",
  },
  openGraph: {
    title: "SRT to VTT Converter - Convert Subtitles Online Free",
    description: "Convert SubRip subtitle files (.srt) to WebVTT (.vtt) format instantly for modern HTML5 video players.",
    url: "https://toolpilot.site/srt-to-vtt",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "SRT to VTT Converter - Convert Subtitles Online Free",
    description: "Convert SubRip subtitle files (.srt) to WebVTT (.vtt) format instantly for modern HTML5 video players.",
  }
};

export default function SrtToVttLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "SRT to VTT Converter",
    "url": "https://toolpilot.site/srt-to-vtt",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Convert SubRip subtitle files (.srt) to WebVTT (.vtt) format instantly for modern HTML5 video players.",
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
