import fs from 'fs';
import path from 'path';

const tools = [
  'age-calculator',
  'bmi-calculator',
  'color-picker',
  'json-formatter',
  'online-ruler',
  'password-generator',
  'percentage-calculator',
  'qr-generator',
  'uuid-generator',
  'word-counter'
];

const BASE_URL = 'https://toolpilot.site';

tools.forEach(tool => {
  const filePath = path.join(process.cwd(), 'src', 'app', tool, 'layout.tsx');
  if (!fs.existsSync(filePath)) return;

  const content = fs.readFileSync(filePath, 'utf-8');

  // Extract title, description, keywords
  const titleMatch = content.match(/title:\s*["']([^"']+)["']/);
  const descMatch = content.match(/description:\s*["']([^"']+)["']/);
  // Match keywords array handling newlines
  const keywordsMatch = content.match(/keywords:\s*\[([\s\S]*?)\]/);
  
  const componentNameMatch = content.match(/export default function ([a-zA-Z]+)/);

  if (!titleMatch || !descMatch || !componentNameMatch) {
    console.log(`Could not parse ${tool}`);
    return;
  }

  const title = titleMatch[1];
  const description = descMatch[1];
  const keywordsStr = keywordsMatch ? `[${keywordsMatch[1]}]` : `[]`;
  const componentName = componentNameMatch[1];
  
  const toolName = title.split(' - ')[0];

  const newContent = `import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "${title}",
  description: "${description}",
  keywords: ${keywordsStr},
  alternates: {
    canonical: "${BASE_URL}/${tool}",
  },
  openGraph: {
    title: "${title}",
    description: "${description}",
    url: "${BASE_URL}/${tool}",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "${title}",
    description: "${description}",
  }
};

export default function ${componentName}({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "${toolName}",
    "url": "${BASE_URL}/${tool}",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "${description}",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    }
  };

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

  fs.writeFileSync(filePath, newContent);
  console.log(`Updated ${tool}`);
});
