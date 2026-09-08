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
  navy: { text: "text-slate-700 dark:text-slate-300", textHover: "hover:text-slate-800 dark:hover:text-slate-200", bgLight: "bg-slate-700/10 dark:bg-slate-300/10" },
  forest: { text: "text-emerald-800 dark:text-emerald-400", textHover: "hover:text-emerald-900 dark:hover:text-emerald-300", bgLight: "bg-emerald-800/10 dark:bg-emerald-400/10" },
  oxblood: { text: "text-rose-900 dark:text-rose-400", textHover: "hover:text-rose-950 dark:hover:text-rose-300", bgLight: "bg-rose-900/10 dark:bg-rose-400/10" },
  plum: { text: "text-purple-900 dark:text-purple-400", textHover: "hover:text-purple-950 dark:hover:text-purple-300", bgLight: "bg-purple-900/10 dark:bg-purple-400/10" },
  gold: { text: "text-amber-800 dark:text-amber-400", textHover: "hover:text-amber-900 dark:hover:text-amber-300", bgLight: "bg-amber-800/10 dark:bg-amber-400/10" },
  prussian: { text: "text-sky-900 dark:text-sky-400", textHover: "hover:text-sky-950 dark:hover:text-sky-300", bgLight: "bg-sky-900/10 dark:bg-sky-400/10" },
  bordeaux: { text: "text-red-900 dark:text-red-400", textHover: "hover:text-red-950 dark:hover:text-red-300", bgLight: "bg-red-900/10 dark:bg-red-400/10" },
} as const;

const CATEGORY_THEMES: Record<string, keyof typeof THEME_CLASSES> = {
  "Text Tools": "navy",
  "Generator Tools": "plum",
  "Calculator Tools": "forest",
  "Developer Tools": "prussian",
  "Converter Tools": "gold",
  "Utility Tools": "navy",
  "Time Tools": "bordeaux",
  "Image Tools": "oxblood",
  "Games": "forest",
  "Fun Tools": "oxblood",
  "Design Tools": "plum",
  "Financial Tools": "gold",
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
  const themeName = currentTool ? CATEGORY_THEMES[currentTool.category] || "navy" : "navy";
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
      <h1 className="mb-3 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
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
