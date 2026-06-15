import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "UUID Generator - Free Online Tool",
  description:
    "Generate random UUID v4 identifiers instantly. Bulk generate up to 100 UUIDs and copy them with one click. Free, no signup required.",
  keywords: ["uuid generator", "guid generator", "random uuid", "unique id generator"],
};

export default function UuidGeneratorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
