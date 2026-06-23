import { Metadata } from "next";

export const metadata: Metadata = {
  title: "SVG Sprite Cropper - Batch Crop Multiple SVG Characters",
  description: "Crop multiple characters from a single SVG sprite sheet online instantly. Define a grid to perfectly align your sprites and download them all as individual high-quality vector SVG files in a ZIP archive.",
  keywords: "svg sprite cropper, batch crop svg, cut multiple svg, sprite sheet cropper, svg grid cropper",
};

export default function SVGSpriteCropperLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
