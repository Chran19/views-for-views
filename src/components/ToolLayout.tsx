import Link from "next/link";
import { tools, getRelatedTools } from "@/lib/tools";
import ShareButton from "@/components/ShareButton";

export interface FAQ {
  question: string;
  answer: string;
}

interface ToolLayoutProps {
  title: string;
  description: string;
  slug: string;
  children: React.ReactNode;
  howToUse: string[];
  features: string[];
  faqs: FAQ[];
}

const THEME_CLASSES = {
  blue: { text: "text-blue-500", textHover: "hover:text-blue-500", bgLight: "bg-blue-500/10" },
  emerald: { text: "text-emerald-500", textHover: "hover:text-emerald-500", bgLight: "bg-emerald-500/10" },
  rose: { text: "text-rose-500", textHover: "hover:text-rose-500", bgLight: "bg-rose-500/10" },
  violet: { text: "text-violet-500", textHover: "hover:text-violet-500", bgLight: "bg-violet-500/10" },
  amber: { text: "text-amber-500", textHover: "hover:text-amber-500", bgLight: "bg-amber-500/10" },
  cyan: { text: "text-cyan-500", textHover: "hover:text-cyan-500", bgLight: "bg-cyan-500/10" },
  fuchsia: { text: "text-fuchsia-500", textHover: "hover:text-fuchsia-500", bgLight: "bg-fuchsia-500/10" },
} as const;

const CATEGORY_THEMES: Record<string, keyof typeof THEME_CLASSES> = {
  "Text Tools": "blue",
  "Generator Tools": "violet",
  "Calculator Tools": "emerald",
  "Developer Tools": "cyan",
  "Converter Tools": "amber",
  "Utility Tools": "blue",
  "Time Tools": "fuchsia",
  "Image Tools": "rose",
  "Games": "fuchsia",
  "Fun Tools": "rose",
  "Design Tools": "rose",
  "Financial Tools": "emerald",
};

export default function ToolLayout({
  title,
  description,
  slug,
  children,
  howToUse,
  features,
  faqs,
}: ToolLayoutProps) {
  const related = getRelatedTools(slug, 4);
  const currentTool = tools.find(t => t.slug === slug);
  const themeName = currentTool ? CATEGORY_THEMES[currentTool.category] || "blue" : "blue";
  const theme = THEME_CLASSES[themeName];

  return (
    <main className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6">
      {/* Breadcrumb */}
      <nav
        className="mb-6 text-sm text-muted-foreground"
        aria-label="Breadcrumb"
      >
        <ol className="flex items-center gap-1.5 list-none p-0 m-0">
          <li>
            <Link href="/" className={`no-underline transition-colors ${theme.textHover}`}>
              Home
            </Link>
          </li>
          <li className="flex items-center gap-1.5">
            <span>/</span>
            <span className="text-foreground font-medium">{title}</span>
          </li>
        </ol>
      </nav>

      {/* H1 Title */}
      <h1 className="mb-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {title}
      </h1>
      <p className="mb-8 max-w-2xl text-lg text-muted-foreground">
        {description}
      </p>

      {/* Tool Content */}
      <div className="mb-12 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
        {children}
      </div>

      {/* Info Sections */}
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-10">
          {/* How to Use */}
          <section>
            <h2 className="mb-4 text-xl font-semibold text-foreground">
              How to Use
            </h2>
            <ol className="space-y-3 list-none p-0 m-0 counter-reset-steps">
              {howToUse.map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${theme.bgLight} ${theme.text}`}>
                    {i + 1}
                  </span>
                  <span className="pt-0.5 text-muted-foreground">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Features */}
          <section>
            <h2 className="mb-4 text-xl font-semibold text-foreground">
              Features
            </h2>
            <ul className="grid gap-2 p-0 m-0 list-none sm:grid-cols-2">
              {features.map((feature, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-muted-foreground"
                >
                  <svg
                    className={`mt-0.5 h-5 w-5 shrink-0 ${theme.text}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  {feature}
                </li>
              ))}
            </ul>
          </section>

          {/* FAQ */}
          <section>
            <h2 className="mb-4 text-xl font-semibold text-foreground">
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {faqs.map((faq, i) => (
                <details
                  key={i}
                  className="group rounded-xl border border-border bg-surface p-4"
                >
                  <summary className="cursor-pointer list-none text-sm font-medium text-foreground [&::-webkit-details-marker]:hidden">
                    <div className="flex items-center justify-between">
                      <span>{faq.question}</span>
                      <svg
                        className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="self-start sticky top-24 space-y-6">
          {/* Ad Slot Placeholder (Commented out for AdSense Approval)
          <div className="rounded-xl border border-dashed border-border bg-muted/30 p-4">
            <p className="text-center text-xs text-muted-foreground">
              Advertisement
            </p>
          </div>
          */}

          <ShareButton title={title} />

          {/* Related Tools */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-foreground">
              Related Tools
            </h3>
            <div className="space-y-2">
              {related.map((tool) => (
                <Link
                  key={tool.slug}
                  href={`/${tool.slug}`}
                  className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3 no-underline hover:bg-surface-hover hover:border-border-hover"
                >
                  <span className={`text-xl ${theme.text}`}>{tool.icon}</span>
                  <div>
                    <div className="text-sm font-medium text-foreground">
                      {tool.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {tool.shortDescription}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* FAQPage Structured Data */}
      {faqs && faqs.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.answer,
                },
              })),
            }),
          }}
        />
      )}

      {/* BreadcrumbList Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              {
                "@type": "ListItem",
                "position": 1,
                "name": "Home",
                "item": "https://kaizer.page"
              },
              {
                "@type": "ListItem",
                "position": 2,
                "name": title,
                "item": `https://kaizer.page/${slug}`
              }
            ]
          }),
        }}
      />
    </main>
  );
}
