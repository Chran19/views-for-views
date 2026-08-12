import * as fs from 'fs';
import * as path from 'path';
import { tools } from '../src/lib/tools';

const appDir = path.join(__dirname, '../src/app');

function generateLayoutCode(tool: any) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    url: `https://kaizer.page/${tool.slug}`,
    applicationCategory: tool.category === "Games" ? "GameApplication" : "UtilityApplication",
    operatingSystem: "All",
    description: tool.description,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD"
    }
  };

  return `import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "${tool.name} - Free Online Tool",
  description: "${tool.description.replace(/"/g, '\\"')}",
  keywords: ${JSON.stringify(tool.keywords)},
  alternates: {
    canonical: "https://kaizer.page/${tool.slug}",
  },
  openGraph: {
    title: "${tool.name} - Free Online Tool",
    description: "${tool.description.replace(/"/g, '\\"')}",
    url: "https://kaizer.page/${tool.slug}",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "${tool.name} - Free Online Tool",
    description: "${tool.description.replace(/"/g, '\\"')}",
  }
};

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = ${JSON.stringify(jsonLd, null, 2)};

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
`;
}

function run() {
  let createdCount = 0;
  for (const tool of tools) {
    const toolDir = path.join(appDir, tool.slug);
    
    // Check if dir exists
    if (!fs.existsSync(toolDir)) {
      continue;
    }
    
    const layoutPath = path.join(toolDir, 'layout.tsx');
    if (!fs.existsSync(layoutPath)) {
      console.log(`Generating layout for: ${tool.slug}`);
      fs.writeFileSync(layoutPath, generateLayoutCode(tool));
      createdCount++;
    }
  }
  
  // Now handle static pages: about, contact, privacy-policy, terms-of-service
  const staticPages = [
    { slug: "about", title: "About Us", desc: "Learn more about Kaizer, our mission, and the team behind the tools." },
    { slug: "contact", title: "Contact Us", desc: "Get in touch with the Kaizer team for support, feedback, or inquiries." },
    { slug: "privacy-policy", title: "Privacy Policy", desc: "Read our privacy policy to understand how Kaizer protects your data." },
    { slug: "terms-of-service", title: "Terms of Service", desc: "Read the terms of service and conditions for using Kaizer tools." },
  ];

  for (const page of staticPages) {
    const pageDir = path.join(appDir, page.slug);
    if (!fs.existsSync(pageDir)) continue;
    
    const layoutPath = path.join(pageDir, 'layout.tsx');
    if (!fs.existsSync(layoutPath)) {
      console.log(`Generating layout for static page: ${page.slug}`);
      const code = `import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "${page.title} - Kaizer",
  description: "${page.desc}",
  alternates: {
    canonical: "https://kaizer.page/${page.slug}",
  },
  openGraph: {
    title: "${page.title} - Kaizer",
    description: "${page.desc}",
    url: "https://kaizer.page/${page.slug}",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "${page.title} - Kaizer",
    description: "${page.desc}",
  }
};

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
`;
      fs.writeFileSync(layoutPath, code);
      createdCount++;
    }
  }

  console.log('Successfully generated ' + createdCount + ' missing layout files.');
}

run();
