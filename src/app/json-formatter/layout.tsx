import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "JSON Formatter - Free Online Tool",
  description:
    "Format, validate, and beautify JSON data online. Minify or prettify JSON with error detection. Free, no signup required.",
  keywords: [
    "json formatter",
    "json validator",
    "json beautifier",
    "json prettify",
    "json minify",
  ],
};

export default function JsonFormatterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
