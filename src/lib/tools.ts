export interface Tool {
  slug: string;
  name: string;
  description: string;
  shortDescription: string;
  category: ToolCategory;
  icon: string;
  keywords: string[];
}

export type ToolCategory =
  | "Text Tools"
  | "Generator Tools"
  | "Calculator Tools"
  | "Developer Tools"
  | "Converter Tools";

export const CATEGORY_ICONS: Record<ToolCategory, string> = {
  "Text Tools": "📝",
  "Generator Tools": "⚡",
  "Calculator Tools": "🧮",
  "Developer Tools": "🛠️",
  "Converter Tools": "🔄",
};

export const tools: Tool[] = [
  {
    slug: "word-counter",
    name: "Word Counter",
    description:
      "Count words, characters, sentences, and paragraphs instantly. Get reading time and speaking time estimates for your text.",
    shortDescription: "Count words, characters & sentences instantly",
    category: "Text Tools",
    icon: "📝",
    keywords: ["word count", "character count", "text counter", "letter count"],
  },
  {
    slug: "qr-generator",
    name: "QR Code Generator",
    description:
      "Generate QR codes from any text or URL for free. Customize colors and size, then download as PNG.",
    shortDescription: "Create QR codes from text or URLs",
    category: "Generator Tools",
    icon: "📱",
    keywords: ["qr code", "qr generator", "barcode", "scan code"],
  },
  {
    slug: "password-generator",
    name: "Password Generator",
    description:
      "Generate strong, secure passwords with customizable length and character options. Uses cryptographic randomness.",
    shortDescription: "Create strong, secure passwords instantly",
    category: "Generator Tools",
    icon: "🔐",
    keywords: [
      "password generator",
      "random password",
      "secure password",
      "strong password",
    ],
  },
  {
    slug: "online-ruler",
    name: "Online Ruler",
    description:
      "Measure objects on your screen with an accurate online ruler. Supports cm, inches, and pixel measurements with calibration.",
    shortDescription: "Measure objects on your screen",
    category: "Converter Tools",
    icon: "📏",
    keywords: [
      "online ruler",
      "screen ruler",
      "measure pixels",
      "cm ruler",
      "inch ruler",
    ],
  },
  {
    slug: "json-formatter",
    name: "JSON Formatter",
    description:
      "Format, validate, and beautify JSON data online. Minify or prettify JSON with syntax highlighting and error detection.",
    shortDescription: "Format & validate JSON data",
    category: "Developer Tools",
    icon: "{ }",
    keywords: [
      "json formatter",
      "json validator",
      "json beautifier",
      "json prettify",
    ],
  },
  {
    slug: "age-calculator",
    name: "Age Calculator",
    description:
      "Calculate your exact age in years, months, and days. Find out your next birthday countdown and day of birth.",
    shortDescription: "Calculate exact age from date of birth",
    category: "Calculator Tools",
    icon: "🎂",
    keywords: [
      "age calculator",
      "birthday calculator",
      "how old am i",
      "date of birth",
    ],
  },
  {
    slug: "bmi-calculator",
    name: "BMI Calculator",
    description:
      "Calculate your Body Mass Index (BMI) with metric or imperial units. Get your BMI category and healthy weight range.",
    shortDescription: "Calculate Body Mass Index instantly",
    category: "Calculator Tools",
    icon: "⚖️",
    keywords: [
      "bmi calculator",
      "body mass index",
      "weight calculator",
      "health calculator",
    ],
  },
  {
    slug: "uuid-generator",
    name: "UUID Generator",
    description:
      "Generate random UUID v4 identifiers instantly. Bulk generate up to 100 UUIDs and copy them with one click.",
    shortDescription: "Generate random UUIDs instantly",
    category: "Developer Tools",
    icon: "🆔",
    keywords: [
      "uuid generator",
      "guid generator",
      "random uuid",
      "unique id",
    ],
  },
  {
    slug: "color-picker",
    name: "Color Picker",
    description:
      "Pick colors and convert between HEX, RGB, and HSL formats. Generate color palettes and check contrast ratios.",
    shortDescription: "Pick colors & convert formats",
    category: "Developer Tools",
    icon: "🎨",
    keywords: [
      "color picker",
      "hex to rgb",
      "color converter",
      "color palette",
    ],
  },
  {
    slug: "percentage-calculator",
    name: "Percentage Calculator",
    description:
      "Calculate percentages easily — find X% of Y, percentage increase/decrease, and more with this free online tool.",
    shortDescription: "Calculate percentages easily",
    category: "Calculator Tools",
    icon: "📊",
    keywords: [
      "percentage calculator",
      "percent calculator",
      "percentage increase",
      "discount calculator",
    ],
  },
];

export function getToolBySlug(slug: string): Tool | undefined {
  return tools.find((t) => t.slug === slug);
}

export function getToolsByCategory(category: ToolCategory): Tool[] {
  return tools.filter((t) => t.category === category);
}

export function getRelatedTools(currentSlug: string, count = 4): Tool[] {
  const current = getToolBySlug(currentSlug);
  if (!current) return tools.slice(0, count);

  const sameCategory = tools.filter(
    (t) => t.category === current.category && t.slug !== currentSlug
  );
  const others = tools.filter(
    (t) => t.category !== current.category && t.slug !== currentSlug
  );

  return [...sameCategory, ...others].slice(0, count);
}

export const categories = Object.keys(CATEGORY_ICONS) as ToolCategory[];
