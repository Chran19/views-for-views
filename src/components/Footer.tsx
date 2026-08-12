"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { tools, categories, getToolsByCategory } from "@/lib/tools";
import KaizerLogo from "@/components/KaizerLogo";
import GeographyFooter from "@/modules/geography/components/GeographyFooter";

export default function Footer() {
  const pathname = usePathname();

  const isGeographyRoute =
    pathname === "/geography" ||
    pathname.startsWith("/countries") ||
    pathname.startsWith("/us-states") ||
    pathname.startsWith("/india-states") ||
    pathname.startsWith("/games/");

  if (isGeographyRoute) {
    return <GeographyFooter />;
  }

  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
        {/* Tool Links Grid */}
        <div className="columns-2 gap-8 sm:columns-3 lg:columns-5">
          {categories.map((cat) => (
            <div key={cat} className="mb-8 w-full">
              <h3 className="mb-3 text-sm font-semibold text-foreground break-after-avoid">
                {cat}
              </h3>
              <ul className="space-y-2">
                {getToolsByCategory(cat).map((tool) => (
                  <li key={tool.slug} className="break-inside-avoid">
                    <Link
                      href={`/${tool.slug}`}
                      className="text-sm text-muted-foreground no-underline hover:text-primary"
                    >
                      {tool.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <KaizerLogo className="h-6 w-auto grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition-all" />
            <span className="ml-1">© {new Date().getFullYear()}</span>
          </div>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <Link href="/privacy-policy" className="no-underline hover:text-primary">
              Privacy Policy
            </Link>
            <Link href="/terms-of-service" className="no-underline hover:text-primary">
              Terms of Service
            </Link>
            <Link href="/disclaimer" className="no-underline hover:text-primary">
              Disclaimer
            </Link>
            <Link href="/about" className="no-underline hover:text-primary">
              About
            </Link>
            <Link href="/contact" className="no-underline hover:text-primary">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
