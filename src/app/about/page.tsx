import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { Zap, ShieldCheck, Sparkles, Smile, Code, Cpu, Server, Mail, Users, Globe, Target, Terminal, Cpu as CpuIcon, Layers, Heart } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us | Kaizer",
  description: "Learn more about Kaizer, our mission, our premium technology stack, and why we provide 50+ free online developer and SEO tools.",
  alternates: {
    canonical: "https://kaizer.page/about",
  },
};

export default function AboutPage() {
  const values = [
    {
      icon: <Zap className="w-6 h-6 text-amber-500" />,
      title: "Lightning Fast Performance",
      desc: "Performance is not an afterthought; it is our foundational pillar. No heavy page reloads, bloated third-party trackers, or bulky framework dependencies. Kaizer utilities are engineered to load instantly and run complex operations locally in a fraction of a second.",
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-indigo-500" />,
      title: "Absolute Privacy First",
      desc: "Your data remains exclusively yours. The vast majority of our tools process all sensitive text, code, hashes, and file manipulations fully client-side directly within your browser. We retain zero server logs of your inputs, providing peace of mind.",
    },
    {
      icon: <Sparkles className="w-6 h-6 text-fuchsia-500" />,
      title: "Premium Modern Aesthetics",
      desc: "Utility tools don't have to look like grey, uninspired windows from 1995. We take immense pride in designing polished, responsive, and glassmorphic interfaces. Form meets function, making our tools not just useful, but an absolute joy to work with.",
    },
    {
      icon: <Smile className="w-6 h-6 text-emerald-500" />,
      title: "100% Free & Accessible",
      desc: "The best tools should be accessible to everyone. There are no premium upgrades, mandatory registration walls, or heavy paywalls blocking core functionality. Kaizer tools are entirely free for developers, designers, students, and hobbyists alike.",
    },
  ];

  const techStack = [
    {
      icon: <Code className="w-6 h-6 text-sky-500" />,
      name: "Next.js 14 App Router",
      desc: "Leveraging the latest in React frameworks for optimized server rendering, intuitive routing architectures, and lightning-fast static page generation. This ensures our pages load almost instantly.",
    },
    {
      icon: <CpuIcon className="w-6 h-6 text-violet-500" />,
      name: "React 19 & Advanced Hooks",
      desc: "Powering the complex interactive tool logic, dynamic state tracking, and fluid animation hooks. We utilize modern concurrency features to ensure heavy computations don't freeze the UI.",
    },
    {
      icon: <Server className="w-6 h-6 text-emerald-500" />,
      name: "Global Edge Deployments",
      desc: "Low-latency delivery of static pages and assets through globally distributed edge CDN servers (Vercel). No matter where you are in the world, Kaizer is delivered from a server near you.",
    },
    {
      icon: <Terminal className="w-6 h-6 text-rose-500" />,
      name: "Tailwind CSS Architecture",
      desc: "Our premium styling is powered entirely by Tailwind CSS, allowing us to maintain a consistent, scalable, and highly customizable design system that natively supports seamless dark/light mode switching.",
    },
    {
      icon: <Layers className="w-6 h-6 text-blue-500" />,
      name: "WebAssembly (Wasm)",
      desc: "For our most intensive tools, such as heavy image compression or cryptographic hashing, we compile native code to WebAssembly to run near-native speeds directly in your browser tab.",
    },
    {
      icon: <Target className="w-6 h-6 text-orange-500" />,
      name: "Strict TypeScript",
      desc: "The entire Kaizer codebase is written in strict TypeScript. This ensures high reliability, fewer runtime bugs, and a rock-solid architecture that scales as we add dozens of new utilities.",
    },
  ];

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:py-20 space-y-24">
      {/* Hero Header */}
      <div className="text-center max-w-4xl mx-auto space-y-6">
        <h1 className="text-5xl font-black tracking-tight text-foreground sm:text-6xl lg:text-7xl">
          About Kaizer
        </h1>
        <p className="text-xl sm:text-2xl text-muted-foreground leading-relaxed">
          Kaizer is a meticulously curated workspace of premium, fast, and privacy-focused online tools built to streamline your daily digital workflow.
        </p>
        <div className="flex items-center justify-center gap-3 pt-4">
          <span className="px-4 py-2 rounded-full bg-muted text-muted-foreground text-sm font-bold border border-border">Established 2026</span>
          <span className="px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-bold border border-primary/20">Built for Creators</span>
        </div>
      </div>

      {/* Our Mission / Origin Section */}
      <div className="grid lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <h2 className="text-3xl sm:text-4xl font-black text-foreground">The Kaizer Mission</h2>
          <div className="prose prose-sm sm:prose-base dark:prose-invert text-muted-foreground leading-loose">
            <p>
              We firmly believe that fundamental, daily digital utilities—such as JSON formatters, text diff checkers, hash generators, and basic calculators—should not be locked behind expensive monthly subscriptions, nor should they be cluttered with intrusive, screen-covering advertisements that drastically degrade performance.
            </p>
            <p>
              The origin of Kaizer stems from a shared frustration among our engineering team. We were tired of relying on slow, outdated, and privacy-invasive websites just to quickly decode a Base64 string or format a snippet of SQL. We wanted a unified platform that respected the user, prioritized speed, and looked beautiful while doing it.
            </p>
            <p>
              Kaizer was engineered with a singularly focused goal: to offer a clean, aesthetic, and lightning-fast developer hub. By executing complex code calculations, data conversions, and file processing directly inside the user's browser, we provide a mathematically secure solution where your proprietary data never leaves your terminal.
            </p>
          </div>
        </div>
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 via-fuchsia-500/20 to-sky-500/20 blur-3xl rounded-full opacity-50" />
          <div className="relative rounded-3xl border border-border bg-card/60 backdrop-blur-xl p-8 sm:p-12 shadow-2xl space-y-8">
            <Globe className="w-16 h-16 text-primary" />
            <h3 className="text-2xl font-bold text-foreground">A Global Toolset</h3>
            <p className="text-muted-foreground leading-relaxed">
              Every day, thousands of developers, data analysts, marketers, and students from over 100 countries rely on Kaizer to bypass the friction of their daily workflows. We are building the modern Swiss Army Knife for the web, prioritizing user experience above all else.
            </p>
          </div>
        </div>
      </div>

      {/* Core Values Grid */}
      <div className="space-y-12">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-black text-foreground mb-4">Our Core Values</h2>
          <p className="text-lg text-muted-foreground">The foundational principles that dictate every engineering and design decision we make.</p>
        </div>
        <div className="grid gap-8 sm:grid-cols-2">
          {values.map((v, i) => (
            <div key={i} className="flex flex-col sm:flex-row gap-6 p-8 rounded-3xl border border-border bg-card shadow-sm hover:border-primary/30 hover:shadow-xl transition-all duration-300 group">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-muted border border-border group-hover:scale-110 transition-transform duration-300">
                {v.icon}
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-bold text-foreground">{v.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{v.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* The Tech Stack */}
      <div className="space-y-12 bg-muted/30 rounded-3xl p-8 sm:p-12 border border-border">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-black text-foreground mb-4">The Engine Beneath</h2>
          <p className="text-lg text-muted-foreground">Kaizer is powered by a state-of-the-art modern web stack, meticulously optimized for performance, scalability, and seamless user experiences.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {techStack.map((t, i) => (
            <div key={i} className="flex flex-col gap-4 p-6 rounded-2xl border border-border bg-card hover:bg-muted/50 transition-colors shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-background border border-border">
                {t.icon}
              </div>
              <div>
                <h3 className="font-bold text-foreground text-lg mb-2">{t.name}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{t.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Future Roadmap */}
      <div className="grid lg:grid-cols-2 gap-12 items-center">
        <div className="order-2 lg:order-1 rounded-3xl border border-border bg-card p-8 sm:p-12 shadow-sm">
          <div className="space-y-6">
            <div className="flex items-center gap-4 text-primary font-bold">
              <Heart className="w-6 h-6" /> Open to Feedback
            </div>
            <h3 className="text-2xl font-bold text-foreground">Community-Driven Development</h3>
            <p className="text-muted-foreground leading-relaxed">
              We don't build tools in a vacuum. The majority of our most popular utilities—like our advanced JSON formatter and text diff checker—were directly requested by our user base. We actively maintain a roadmap based on community upvotes and frequent feature requests.
            </p>
            <ul className="space-y-3 text-muted-foreground">
              <li className="flex items-center gap-3"><Users className="w-5 h-5 text-emerald-500" /> Over 50+ Tools Planned for 2027</li>
              <li className="flex items-center gap-3"><Users className="w-5 h-5 text-sky-500" /> Offline Progressive Web App (PWA) Support</li>
              <li className="flex items-center gap-3"><Users className="w-5 h-5 text-fuchsia-500" /> Open Source Component Library Release</li>
            </ul>
          </div>
        </div>
        <div className="order-1 lg:order-2 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-black text-foreground">Looking to the Future</h2>
          <div className="prose prose-sm sm:prose-base dark:prose-invert text-muted-foreground leading-loose">
            <p>
              While Kaizer started as a simple collection of text formatting tools, our vision has expanded significantly. We are committed to maintaining the platform as a completely free resource for the foreseeable future. By operating with extremely low server overhead (thanks to our client-side architecture), we can sustain the platform without resorting to paywalls.
            </p>
            <p>
              Our upcoming roadmap includes deep integrations with local file system APIs, allowing you to process massive gigabyte-sized CSVs or log files directly in your browser without ever waiting for an upload bar. We are pushing the boundaries of what is possible within a web browser.
            </p>
          </div>
        </div>
      </div>

      {/* Contact Trigger CTA */}
      <div className="p-8 sm:p-16 rounded-3xl bg-foreground text-background text-center max-w-4xl mx-auto space-y-8 shadow-2xl relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        <div className="relative z-10 space-y-4">
          <h3 className="text-3xl sm:text-4xl font-black">Have a Suggestion or Found a Bug?</h3>
          <p className="text-lg text-background/80 max-w-2xl mx-auto leading-relaxed">
            We update Kaizer constantly, coding new tools and pushing optimization releases based on what users like you request. If you have an idea, need support, or just want to say hi, reach out!
          </p>
        </div>
        <div className="relative z-10 pt-4">
          <Link href="/contact" className="inline-flex items-center gap-2 font-bold text-foreground bg-background hover:bg-background/90 px-8 py-4 rounded-xl hover:scale-105 transition-all active:scale-95 duration-200 no-underline shadow-xl">
            <Mail className="w-5 h-5" /> Get in Touch with the Team
          </Link>
        </div>
      </div>
    </main>
  );
}
