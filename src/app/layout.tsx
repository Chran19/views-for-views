import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Geist_Mono } from "next/font/google";
import { ThemeProvider, themeScript } from "@/components/ThemeProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ToolPilot - Free Online Tools for Everyday Tasks",
    template: "%s | ToolPilot",
  },
  description:
    "Free online tools: word counter, QR generator, password generator, JSON formatter, calculators and more. No signup, no download — works instantly in your browser.",
  keywords: [
    "online tools",
    "free tools",
    "word counter",
    "qr generator",
    "password generator",
    "json formatter",
    "calculator",
  ],
  authors: [{ name: "ToolPilot" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "ToolPilot",
    title: "ToolPilot - Free Online Tools for Everyday Tasks",
    description:
      "Free online tools: word counter, QR generator, password generator, JSON formatter, calculators and more.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ToolPilot - Free Online Tools",
    description: "Free online tools that work instantly in your browser.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        <ThemeProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
          >
            Skip to content
          </a>
          <Header />
          <div id="main-content" className="flex-1">
            {children}
          </div>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
