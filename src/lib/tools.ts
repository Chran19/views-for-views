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
  | "Converter Tools"
  | "Utility Tools"
  | "Time Tools";

export const CATEGORY_ICONS: Record<ToolCategory, string> = {
  "Text Tools": "📝",
  "Generator Tools": "⚡",
  "Calculator Tools": "🧮",
  "Developer Tools": "🛠️",
  "Converter Tools": "🔄",
  "Utility Tools": "📏",
  "Time Tools": "⏱️",
};

export const tools: Tool[] = [
  {
    slug: "word-counter",
    name: "Word Counter",
    description: "Count words, characters, sentences, and paragraphs instantly. Get reading time and speaking time estimates.",
    shortDescription: "Count words, characters & sentences",
    category: "Text Tools",
    icon: "📝",
    keywords: ["word count", "character count", "text counter", "letter count"],
  },
  {
    slug: "case-converter",
    name: "Text Case Converter",
    description: "Convert text instantly to UPPERCASE, lowercase, Title Case, camelCase, snake_case, and more.",
    shortDescription: "Change text case format",
    category: "Text Tools",
    icon: "Aa",
    keywords: ["text case converter", "online case converter", "change text case"],
  },
  {
    slug: "password-generator",
    name: "Password Generator",
    description: "Generate strong, secure passwords with customizable length and character options.",
    shortDescription: "Create strong, secure passwords",
    category: "Generator Tools",
    icon: "🔐",
    keywords: ["password generator", "random password", "secure password", "strong password"],
  },
  {
    slug: "qr-generator",
    name: "QR Code Generator",
    description: "Generate QR codes from any text or URL for free. Customize colors and size.",
    shortDescription: "Create QR codes from text or URLs",
    category: "Generator Tools",
    icon: "📱",
    keywords: ["qr code", "qr generator", "barcode", "scan code"],
  },
  {
    slug: "random-number",
    name: "Random Number Generator",
    description: "Generate random numbers instantly. Set limits, pick multiple numbers, and optionally prevent duplicates.",
    shortDescription: "Pick random numbers from a range",
    category: "Generator Tools",
    icon: "🎲",
    keywords: ["random number generator", "rng", "random picker", "generate random numbers"],
  },
  {
    slug: "lorem-ipsum",
    name: "Lorem Ipsum Generator",
    description: "Generate standard dummy text for your designs. Choose between paragraphs, words, or sentences.",
    shortDescription: "Generate placeholder dummy text",
    category: "Generator Tools",
    icon: "📜",
    keywords: ["lorem ipsum generator", "dummy text generator", "placeholder text"],
  },
  {
    slug: "json-formatter",
    name: "JSON Formatter",
    description: "Format, validate, and beautify JSON data online. Minify or prettify JSON with syntax highlighting.",
    shortDescription: "Format & validate JSON data",
    category: "Developer Tools",
    icon: "{ }",
    keywords: ["json formatter", "json validator", "json beautifier", "json prettify"],
  },
  {
    slug: "uuid-generator",
    name: "UUID Generator",
    description: "Generate random UUID v4 identifiers instantly. Bulk generate up to 100 UUIDs.",
    shortDescription: "Generate random UUIDs instantly",
    category: "Developer Tools",
    icon: "🆔",
    keywords: ["uuid generator", "guid generator", "random uuid", "unique id"],
  },
  {
    slug: "base64-converter",
    name: "Base64 Encoder / Decoder",
    description: "Encode text to Base64 format or decode Base64 back into readable text instantly.",
    shortDescription: "Encode text or files to Base64",
    category: "Developer Tools",
    icon: "🔄",
    keywords: ["base64 encode", "base64 decode", "base64 converter", "online base64"],
  },
  {
    slug: "url-converter",
    name: "URL Encoder / Decoder",
    description: "Safely encode URLs with percent-encoding or decode URL strings into readable text.",
    shortDescription: "Safely encode or decode URLs",
    category: "Developer Tools",
    icon: "🔗",
    keywords: ["url encode", "url decode", "percent encoding", "online url encoder"],
  },
  {
    slug: "color-picker",
    name: "Color Picker",
    description: "Pick colors and convert between HEX, RGB, and HSL formats. Check contrast ratios.",
    shortDescription: "Pick colors & convert formats",
    category: "Developer Tools",
    icon: "🎨",
    keywords: ["color picker", "hex to rgb", "color converter", "color palette"],
  },
  {
    slug: "percentage-calculator",
    name: "Percentage Calculator",
    description: "Calculate percentages easily — find X% of Y, percentage increase/decrease, and more.",
    shortDescription: "Calculate percentages easily",
    category: "Calculator Tools",
    icon: "📊",
    keywords: ["percentage calculator", "percent calculator", "percentage increase"],
  },
  {
    slug: "age-calculator",
    name: "Age Calculator",
    description: "Calculate your exact age in years, months, and days. Find out your next birthday countdown.",
    shortDescription: "Calculate exact age from date of birth",
    category: "Calculator Tools",
    icon: "🎂",
    keywords: ["age calculator", "birthday calculator", "how old am i", "date of birth"],
  },
  {
    slug: "bmi-calculator",
    name: "BMI Calculator",
    description: "Calculate your Body Mass Index (BMI) with metric or imperial units.",
    shortDescription: "Calculate Body Mass Index instantly",
    category: "Calculator Tools",
    icon: "⚖️",
    keywords: ["bmi calculator", "body mass index", "weight calculator", "health calculator"],
  },
  {
    slug: "online-ruler",
    name: "Online Ruler",
    description: "Measure objects on your screen with an accurate online ruler. Supports cm and inches.",
    shortDescription: "Measure objects on your screen",
    category: "Converter Tools",
    icon: "📏",
    keywords: ["online ruler", "screen ruler", "cm ruler", "inch ruler"],
  },
  {
    slug: "stopwatch",
    name: "Online Stopwatch",
    description: "A free, easy-to-use online stopwatch with split lap times. Precise to the millisecond.",
    shortDescription: "Accurate stopwatch with laps",
    category: "Time Tools",
    icon: "⏱️",
    keywords: ["online stopwatch", "stop watch", "timer", "lap timer"],
  },
  {
    slug: "countdown-timer",
    name: "Countdown Timer",
    description: "Set a countdown timer for your tasks, study sessions, or workouts. Rings an alarm when time is up.",
    shortDescription: "Set a timer with an alarm",
    category: "Time Tools",
    icon: "⏳",
    keywords: ["countdown timer", "online timer", "timer", "alarm clock"],
  },
  {
    slug: "remove-duplicate-lines",
    name: "Remove Duplicate Lines",
    description: "Clean up your text lists by instantly removing duplicate lines. Supports case-insensitivity.",
    shortDescription: "Delete duplicate text lines",
    category: "Text Tools",
    icon: "🧹",
    keywords: ["remove duplicate lines", "delete duplicate text", "remove duplicates"],
  },
  {
    slug: "sort-lines",
    name: "Sort Lines Alphabetically",
    description: "Easily sort lists of text alphabetically or numerically (A-Z or Z-A). Supports natural sorting.",
    shortDescription: "Sort lists alphabetically",
    category: "Text Tools",
    icon: "🔤",
    keywords: ["sort lines", "alphabetical sorter", "sort list online", "order alphabetically"],
  },
  {
    slug: "reverse-text",
    name: "Reverse Text",
    description: "Reverse text backwards, flip word order, or reverse the order of lines instantly.",
    shortDescription: "Reverse text backwards",
    category: "Text Tools",
    icon: "🔁",
    keywords: ["reverse text", "backwards text", "flip text"],
  },
  {
    slug: "text-diff-checker",
    name: "Text Diff Checker",
    description: "Compare two pieces of text to instantly highlight the differences. Perfect for code reviews, document comparison, and content editing.",
    shortDescription: "Compare text and code differences",
    category: "Text Tools",
    icon: "🔍",
    keywords: ["text diff checker", "compare text", "diff tool", "code difference"],
  },
  {
    slug: "unit-converter",
    name: "Unit Converter",
    description: "Instantly convert length, weight, temperature, and data storage units. Fast, free, and completely online.",
    shortDescription: "Convert measurement units",
    category: "Converter Tools",
    icon: "📐",
    keywords: ["unit converter", "convert units", "length converter", "weight converter", "temperature converter"],
  },
  {
    slug: "hash-generator",
    name: "Hash Generator",
    description: "Instantly generate cryptographic hashes from your text. Supports MD5, SHA-1, SHA-256, and SHA-512.",
    shortDescription: "Generate MD5, SHA-1, SHA-256 hashes",
    category: "Developer Tools",
    icon: "🛡️",
    keywords: ["hash generator", "md5 generator", "sha256 generator", "hash text online"],
  },
  {
    slug: "json-validator",
    name: "JSON Validator",
    description: "Instantly validate, format, and fix your JSON data. Catch syntax errors exactly where they happen.",
    shortDescription: "Check and format JSON syntax",
    category: "Developer Tools",
    icon: "✅",
    keywords: ["json validator", "json checker", "validate json online", "json syntax check"],
  },
  {
    slug: "meta-tag-generator",
    name: "Meta Tag Generator",
    description: "Create perfectly formatted HTML meta tags and Open Graph elements for your website to boost your SEO.",
    shortDescription: "Generate HTML SEO meta tags",
    category: "Developer Tools",
    icon: "🏷️",
    keywords: ["meta tag generator", "seo tags", "open graph generator", "html meta tags"],
  },
  {
    slug: "date-difference",
    name: "Date Difference Calculator",
    description: "Calculate the exact duration between two dates in years, months, weeks, and days.",
    shortDescription: "Calculate days between dates",
    category: "Calculator Tools",
    icon: "📅",
    keywords: ["date difference", "days between dates", "time duration", "age calculator"],
  },
  {
    slug: "unix-converter",
    name: "Unix Timestamp Converter",
    description: "Instantly convert Unix epoch timestamps to human-readable dates, and dates back to epoch.",
    shortDescription: "Convert epoch timestamps to date",
    category: "Developer Tools",
    icon: "⏱️",
    keywords: ["unix timestamp", "epoch converter", "time to epoch", "date converter"],
  },
  {
    slug: "working-days",
    name: "Working Days Calculator",
    description: "Calculate the exact number of business days between two dates by automatically excluding weekends.",
    shortDescription: "Calculate business days between dates",
    category: "Calculator Tools",
    icon: "🏢",
    keywords: ["working days", "business days", "days excluding weekends", "work days"],
  },
  {
    slug: "username-generator",
    name: "Username Generator",
    description: "Create cool, funny, and unique usernames for gaming, social media, and forums instantly.",
    shortDescription: "Generate unique random usernames",
    category: "Generator Tools",
    icon: "👤",
    keywords: ["username generator", "random username", "gaming names", "cool usernames"],
  },
  {
    slug: "random-picker",
    name: "Random Picker Wheel",
    description: "Paste a list of names or items and let our fair random picker choose a winner for you instantly.",
    shortDescription: "Spin to pick a random name",
    category: "Generator Tools",
    icon: "🎡",
    keywords: ["random picker", "spin wheel", "name picker", "giveaway winner"],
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
