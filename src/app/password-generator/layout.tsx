import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Password Generator - Free Secure Tool",
  description:
    "Generate strong, secure passwords instantly. Customizable length, character types, and bulk generation. Uses cryptographic randomness. Free, no signup.",
  keywords: [
    "password generator",
    "random password",
    "secure password",
    "strong password generator",
  ],
};

export default function PasswordGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
