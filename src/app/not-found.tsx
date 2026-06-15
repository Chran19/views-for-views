import Link from "next/link";
import { tools } from "@/lib/tools";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-[1200px] flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <div className="mb-6 text-7xl">🔍</div>
      <h1 className="mb-3 text-3xl font-bold text-foreground">
        Page Not Found
      </h1>
      <p className="mb-8 max-w-md text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist. Try one of our
        popular tools below.
      </p>

      <div className="mb-8 grid w-full max-w-lg gap-2">
        {tools.slice(0, 5).map((tool) => (
          <Link
            key={tool.slug}
            href={`/${tool.slug}`}
            className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 no-underline hover:bg-card-hover hover:border-border-hover"
          >
            <span className="text-xl">{tool.icon}</span>
            <span className="text-sm font-medium text-foreground">
              {tool.name}
            </span>
          </Link>
        ))}
      </div>

      <Link
        href="/"
        className="rounded-xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground no-underline hover:bg-primary-hover"
      >
        Back to Home
      </Link>
    </main>
  );
}
