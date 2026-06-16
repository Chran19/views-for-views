import React from "react";

export interface Tool {
  slug: string;
  name: string;
  description: string;
  shortDescription: string;
  category: ToolCategory;
  icon: React.ReactNode;
  keywords: string[];
}

export type ToolCategory =
  | "Text Tools"
  | "Generator Tools"
  | "Calculator Tools"
  | "Developer Tools"
  | "Converter Tools"
  | "Utility Tools"
  | "Time Tools"
  | "Image Tools";

// SVG Helper for extremely clean inline icons
const IconWrapper = ({ children }: { children: React.ReactNode }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

export const CATEGORY_ICONS: Record<ToolCategory, React.ReactNode> = {
  "Text Tools": <IconWrapper><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></IconWrapper>,
  "Generator Tools": <IconWrapper><path d="m13 2-2 2.5h3L11 22l2-2.5h-3L13 2Z"/></IconWrapper>,
  "Calculator Tools": <IconWrapper><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/></IconWrapper>,
  "Developer Tools": <IconWrapper><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></IconWrapper>,
  "Converter Tools": <IconWrapper><path d="M3 2v6h6"/><path d="M21 12A9 9 0 0 0 6 5.3L3 8"/><path d="M21 22v-6h-6"/><path d="M3 12a9 9 0 0 0 15 6.7l3-2.7"/></IconWrapper>,
  "Utility Tools": <IconWrapper><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></IconWrapper>,
  "Time Tools": <IconWrapper><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></IconWrapper>,
  "Image Tools": <IconWrapper><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></IconWrapper>,
};

export const tools: Tool[] = [
  {
    slug: "word-counter",
    name: "Word Counter",
    description: "Count words, characters, sentences, and paragraphs instantly. Get reading time and speaking time estimates.",
    shortDescription: "Count words, characters & sentences",
    category: "Text Tools",
    icon: <IconWrapper><path d="M15 12H3"/><path d="M17 18H3"/><path d="M21 6H3"/></IconWrapper>,
    keywords: ["word count", "character count", "text counter", "letter count"],
  },
  {
    slug: "case-converter",
    name: "Text Case Converter",
    description: "Convert text instantly to UPPERCASE, lowercase, Title Case, camelCase, snake_case, and more.",
    shortDescription: "Change text case format",
    category: "Text Tools",
    icon: <IconWrapper><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" x2="15" y1="20" y2="20"/><line x1="12" x2="12" y1="4" y2="20"/></IconWrapper>,
    keywords: ["text case converter", "online case converter", "change text case"],
  },
  {
    slug: "password-generator",
    name: "Password Generator",
    description: "Generate strong, secure passwords with customizable length and character options.",
    shortDescription: "Create strong, secure passwords",
    category: "Generator Tools",
    icon: <IconWrapper><path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/></IconWrapper>,
    keywords: ["password generator", "random password", "secure password", "strong password"],
  },
  {
    slug: "qr-generator",
    name: "QR Code Generator",
    description: "Generate QR codes from any text or URL for free. Customize colors and size.",
    shortDescription: "Create QR codes from text or URLs",
    category: "Generator Tools",
    icon: <IconWrapper><rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/></IconWrapper>,
    keywords: ["qr code", "qr generator", "barcode", "scan code"],
  },
  {
    slug: "random-number",
    name: "Random Number Generator",
    description: "Generate random numbers instantly. Set limits, pick multiple numbers, and optionally prevent duplicates.",
    shortDescription: "Pick random numbers from a range",
    category: "Generator Tools",
    icon: <IconWrapper><rect width="12" height="12" x="2" y="10" rx="2" ry="2"/><path d="m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"/><path d="M6 18h.01"/><path d="M10 14h.01"/><path d="M15 6h.01"/><path d="M18 9h.01"/></IconWrapper>,
    keywords: ["random number generator", "rng", "random picker", "generate random numbers"],
  },
  {
    slug: "lorem-ipsum",
    name: "Lorem Ipsum Generator",
    description: "Generate standard dummy text for your designs. Choose between paragraphs, words, or sentences.",
    shortDescription: "Generate placeholder dummy text",
    category: "Generator Tools",
    icon: <IconWrapper><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/></IconWrapper>,
    keywords: ["lorem ipsum generator", "dummy text generator", "placeholder text"],
  },
  {
    slug: "json-formatter",
    name: "JSON Formatter",
    description: "Format, validate, and beautify JSON data online. Minify or prettify JSON with syntax highlighting.",
    shortDescription: "Format & validate JSON data",
    category: "Developer Tools",
    icon: <IconWrapper><path d="M16 3h3v18h-3"/><path d="M8 21H5V3h3"/></IconWrapper>,
    keywords: ["json formatter", "json validator", "json beautifier", "json prettify"],
  },
  {
    slug: "uuid-generator",
    name: "UUID Generator",
    description: "Generate random UUID v4 identifiers instantly. Bulk generate up to 100 UUIDs.",
    shortDescription: "Generate random UUIDs instantly",
    category: "Developer Tools",
    icon: <IconWrapper><path d="M2 12C2 6.5 6.5 2 12 2a10 10 0 0 1 8 4"/><path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"/><path d="M8.65 22c.21-.66.45-1.32.57-2"/><path d="M11.5 3A8.5 8.5 0 0 0 4 12c0 2.5 1 5 1.5 7"/><path d="M14.5 22c-.5-1.5-1-4-1-6v-1a2.5 2.5 0 0 1 5 0v1c0 2-1 4.5-1.5 6"/><path d="M17 12a5 5 0 0 0-10 0c0 1.5.5 4 1 6"/><path d="M21 12a9 9 0 0 0-9-9c-2 0-3.5.5-5 1.5"/><path d="M22 12c0 3.5-1.5 7-3 9"/></IconWrapper>,
    keywords: ["uuid generator", "guid generator", "random uuid", "unique id"],
  },
  {
    slug: "base64-converter",
    name: "Base64 Encoder / Decoder",
    description: "Encode text to Base64 format or decode Base64 back into readable text instantly.",
    shortDescription: "Encode text or files to Base64",
    category: "Developer Tools",
    icon: <IconWrapper><rect x="14" y="14" width="4" height="6" rx="2"/><rect x="6" y="4" width="4" height="6" rx="2"/><path d="M6 20h4"/><path d="M14 10h4"/><path d="M6 14h2v6"/><path d="M14 4h2v6"/></IconWrapper>,
    keywords: ["base64 encode", "base64 decode", "base64 converter", "online base64"],
  },
  {
    slug: "url-converter",
    name: "URL Encoder / Decoder",
    description: "Safely encode URLs with percent-encoding or decode URL strings into readable text.",
    shortDescription: "Safely encode or decode URLs",
    category: "Developer Tools",
    icon: <IconWrapper><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></IconWrapper>,
    keywords: ["url encode", "url decode", "percent encoding", "online url encoder"],
  },
  {
    slug: "color-picker",
    name: "Color Picker",
    description: "Pick colors and convert between HEX, RGB, and HSL formats. Check contrast ratios.",
    shortDescription: "Pick colors & convert formats",
    category: "Developer Tools",
    icon: <IconWrapper><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></IconWrapper>,
    keywords: ["color picker", "hex to rgb", "color converter", "color palette"],
  },
  {
    slug: "percentage-calculator",
    name: "Percentage Calculator",
    description: "Calculate percentages easily — find X% of Y, percentage increase/decrease, and more.",
    shortDescription: "Calculate percentages easily",
    category: "Calculator Tools",
    icon: <IconWrapper><line x1="19" x2="5" y1="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></IconWrapper>,
    keywords: ["percentage calculator", "percent calculator", "percentage increase"],
  },
  {
    slug: "age-calculator",
    name: "Age Calculator",
    description: "Calculate your exact age in years, months, and days. Find out your next birthday countdown.",
    shortDescription: "Calculate exact age from date of birth",
    category: "Calculator Tools",
    icon: <IconWrapper><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M7 21v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2"/></IconWrapper>,
    keywords: ["age calculator", "birthday calculator", "how old am i", "date of birth"],
  },
  {
    slug: "bmi-calculator",
    name: "BMI Calculator",
    description: "Calculate your Body Mass Index (BMI) with metric or imperial units.",
    shortDescription: "Calculate Body Mass Index instantly",
    category: "Calculator Tools",
    icon: <IconWrapper><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></IconWrapper>,
    keywords: ["bmi calculator", "body mass index", "weight calculator", "health calculator"],
  },
  {
    slug: "online-ruler",
    name: "Online Ruler",
    description: "Measure objects on your screen with an accurate online ruler. Supports cm and inches.",
    shortDescription: "Measure objects on your screen",
    category: "Converter Tools",
    icon: <IconWrapper><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/></IconWrapper>,
    keywords: ["online ruler", "screen ruler", "cm ruler", "inch ruler"],
  },
  {
    slug: "stopwatch",
    name: "Online Stopwatch",
    description: "A free, easy-to-use online stopwatch with split lap times. Precise to the millisecond.",
    shortDescription: "Accurate stopwatch with laps",
    category: "Time Tools",
    icon: <IconWrapper><line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/></IconWrapper>,
    keywords: ["online stopwatch", "stop watch", "timer", "lap timer"],
  },
  {
    slug: "countdown-timer",
    name: "Countdown Timer",
    description: "Set a countdown timer for your tasks, study sessions, or workouts. Rings an alarm when time is up.",
    shortDescription: "Set a timer with an alarm",
    category: "Time Tools",
    icon: <IconWrapper><path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/></IconWrapper>,
    keywords: ["countdown timer", "online timer", "timer", "alarm clock"],
  },
  {
    slug: "remove-duplicate-lines",
    name: "Remove Duplicate Lines",
    description: "Clean up your text lists by instantly removing duplicate lines. Supports case-insensitivity.",
    shortDescription: "Delete duplicate text lines",
    category: "Text Tools",
    icon: <IconWrapper><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/></IconWrapper>,
    keywords: ["remove duplicate lines", "delete duplicate text", "remove duplicates"],
  },
  {
    slug: "sort-lines",
    name: "Sort Lines Alphabetically",
    description: "Easily sort lists of text alphabetically or numerically (A-Z or Z-A). Supports natural sorting.",
    shortDescription: "Sort lists alphabetically",
    category: "Text Tools",
    icon: <IconWrapper><path d="m3 16 4 4 4-4"/><path d="M7 20V4"/><path d="M20 8h-5"/><path d="M15 10V6.5a2.5 2.5 0 0 1 5 0V10"/><path d="M15 14h5l-5 6h5"/></IconWrapper>,
    keywords: ["sort lines", "alphabetical sorter", "sort list online", "order alphabetically"],
  },
  {
    slug: "reverse-text",
    name: "Reverse Text",
    description: "Reverse text backwards, flip word order, or reverse the order of lines instantly.",
    shortDescription: "Reverse text backwards",
    category: "Text Tools",
    icon: <IconWrapper><path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/></IconWrapper>,
    keywords: ["reverse text", "backwards text", "flip text"],
  },
  {
    slug: "text-diff-checker",
    name: "Text Diff Checker",
    description: "Compare two pieces of text to instantly highlight the differences. Perfect for code reviews, document comparison, and content editing.",
    shortDescription: "Compare text and code differences",
    category: "Text Tools",
    icon: <IconWrapper><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="12" x2="12" y1="13" y2="17"/><line x1="10" x2="14" y1="15" y2="15"/><line x1="10" x2="14" y1="11" y2="11"/></IconWrapper>,
    keywords: ["text diff checker", "compare text", "diff tool", "code difference"],
  },
  {
    slug: "unit-converter",
    name: "Unit Converter",
    description: "Instantly convert length, weight, temperature, and data storage units. Fast, free, and completely online.",
    shortDescription: "Convert measurement units",
    category: "Converter Tools",
    icon: <IconWrapper><rect width="8" height="8" x="2" y="2" rx="2"/><path d="M14 2c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2"/><path d="M20 2c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2"/><path d="M10 18H5c-1.7 0-3-1.3-3-3v-1"/><polyline points="7 21 10 18 7 15"/><rect width="8" height="8" x="14" y="14" rx="2"/></IconWrapper>,
    keywords: ["unit converter", "convert units", "length converter", "weight converter", "temperature converter"],
  },
  {
    slug: "hash-generator",
    name: "Hash Generator",
    description: "Instantly generate cryptographic hashes from your text. Supports MD5, SHA-1, SHA-256, and SHA-512.",
    shortDescription: "Generate MD5, SHA-1, SHA-256 hashes",
    category: "Developer Tools",
    icon: <IconWrapper><line x1="4" x2="20" y1="9" y2="9"/><line x1="4" x2="20" y1="15" y2="15"/><line x1="10" x2="8" y1="3" y2="21"/><line x1="16" x2="14" y1="3" y2="21"/></IconWrapper>,
    keywords: ["hash generator", "md5 generator", "sha256 generator", "hash text online"],
  },
  {
    slug: "json-validator",
    name: "JSON Validator",
    description: "Instantly validate, format, and fix your JSON data. Catch syntax errors exactly where they happen.",
    shortDescription: "Check and format JSON syntax",
    category: "Developer Tools",
    icon: <IconWrapper><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M10 12v1c0 .6-.4 1-1 1H8v1h1c.6 0 1 .4 1 1v1"/><path d="M14 12v1c0 .6.4 1 1 1h1v1h-1c-.6 0-1 .4-1 1v1"/></IconWrapper>,
    keywords: ["json validator", "json checker", "validate json online", "json syntax check"],
  },
  {
    slug: "meta-tag-generator",
    name: "Meta Tag Generator",
    description: "Create perfectly formatted HTML meta tags and Open Graph elements for your website to boost your SEO.",
    shortDescription: "Generate HTML SEO meta tags",
    category: "Developer Tools",
    icon: <IconWrapper><path d="m15 5 6.3 6.3a2.4 2.4 0 0 1 0 3.4L17 19"/><path d="M9.586 5.586A2 2 0 0 0 8.172 5H3v5.172a2 2 0 0 0 .586 1.414l8.204 8.204a2.426 2.426 0 0 0 3.42 0l3.584-3.584a2.426 2.426 0 0 0 0-3.42z"/><circle cx="6.5" cy="9.5" r=".5" fill="currentColor"/></IconWrapper>,
    keywords: ["meta tag generator", "seo tags", "open graph generator", "html meta tags"],
  },
  {
    slug: "date-difference",
    name: "Date Difference Calculator",
    description: "Calculate the exact duration between two dates in years, months, weeks, and days.",
    shortDescription: "Calculate days between dates",
    category: "Calculator Tools",
    icon: <IconWrapper><path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h5"/><path d="M17.5 17.5 16 16.25V14"/><circle cx="16" cy="16" r="6"/></IconWrapper>,
    keywords: ["date difference", "days between dates", "time duration", "age calculator"],
  },
  {
    slug: "unix-converter",
    name: "Unix Timestamp Converter",
    description: "Instantly convert Unix epoch timestamps to human-readable dates, and dates back to epoch.",
    shortDescription: "Convert epoch timestamps to date",
    category: "Developer Tools",
    icon: <IconWrapper><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></IconWrapper>,
    keywords: ["unix timestamp", "epoch converter", "time to epoch", "date converter"],
  },
  {
    slug: "working-days",
    name: "Working Days Calculator",
    description: "Calculate the exact number of business days between two dates by automatically excluding weekends.",
    shortDescription: "Calculate business days between dates",
    category: "Calculator Tools",
    icon: <IconWrapper><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></IconWrapper>,
    keywords: ["working days", "business days", "days excluding weekends", "work days"],
  },
  {
    slug: "username-generator",
    name: "Username Generator",
    description: "Create cool, funny, and unique usernames for gaming, social media, and forums instantly.",
    shortDescription: "Generate unique random usernames",
    category: "Generator Tools",
    icon: <IconWrapper><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/></IconWrapper>,
    keywords: ["username generator", "random username", "gaming names", "cool usernames"],
  },
  {
    slug: "random-picker",
    name: "Random Picker Wheel",
    description: "Paste a list of names or items and let our fair random picker choose a winner for you instantly.",
    shortDescription: "Spin to pick a random name",
    category: "Generator Tools",
    icon: <IconWrapper><path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.8.8 3.6 2.1l2 3.1"/><path d="m22 18-4-4v8z"/><path d="M15 13.7l1.4 2.1c.8 1.3 2.1 2.1 3.6 2.1h2"/></IconWrapper>,
    keywords: ["random picker", "spin wheel", "name picker", "giveaway winner"],
  },
  {
    slug: "gpa-calculator",
    name: "GPA Calculator",
    description: "Calculate your college semester GPA and cumulative CGPA instantly.",
    shortDescription: "Calculate semester and CGPA",
    category: "Calculator Tools",
    icon: <IconWrapper><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></IconWrapper>,
    keywords: ["gpa calculator", "cgpa calculator", "grade point average", "student calculator"],
  },
  {
    slug: "attendance-calculator",
    name: "Attendance Calculator",
    description: "Find out exactly how many classes you can skip or need to attend to hit your college target percentage.",
    shortDescription: "See how many classes you can skip",
    category: "Calculator Tools",
    icon: <IconWrapper><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></IconWrapper>,
    keywords: ["attendance calculator", "class attendance", "student attendance tracker", "how many classes can I skip"],
  },
  {
    slug: "love-calculator",
    name: "Love Calculator",
    description: "Test your compatibility! Enter your name and your crush's name to find out if you are a match.",
    shortDescription: "Check your name compatibility",
    category: "Generator Tools",
    icon: <IconWrapper><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></IconWrapper>,
    keywords: ["love calculator", "name compatibility", "relationship test", "crush calculator"],
  },
  {
    slug: "zodiac-compatibility",
    name: "Zodiac Compatibility Test",
    description: "Discover your astrological love score and relationship dynamic based on your star signs.",
    shortDescription: "Check astrological compatibility",
    category: "Generator Tools",
    icon: <IconWrapper><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></IconWrapper>,
    keywords: ["zodiac compatibility", "astrology love match", "horoscope compatibility", "star sign"],
  },
  {
    slug: "truth-or-dare",
    name: "Truth or Dare",
    description: "Play the classic party game with hundreds of curated, fun, and safe truths and dares.",
    shortDescription: "Generate random truths and dares",
    category: "Generator Tools",
    icon: <IconWrapper><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></IconWrapper>,
    keywords: ["truth or dare", "truth or dare generator", "party games", "random questions"],
  },
  {
    slug: "image-compressor",
    name: "Image Compressor",
    description: "Compress JPG, PNG, and WEBP images instantly. Reduce file size locally in your browser without uploading to any server.",
    shortDescription: "Compress images locally",
    category: "Image Tools",
    icon: <IconWrapper><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m8 17 4 4 4-4"/></IconWrapper>,
    keywords: ["image compressor", "compress image", "reduce image size", "compress jpg", "compress png"],
  },
  {
    slug: "image-resizer",
    name: "Image Resizer",
    description: "Resize images to custom dimensions online. Instantly change the width and height of any image without losing quality.",
    shortDescription: "Resize images to custom width & height",
    category: "Image Tools",
    icon: <IconWrapper><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></IconWrapper>, // Maximize/Resize
    keywords: ["image resizer", "resize image online", "change image dimensions", "scale image"],
  },
  {
    slug: "png-to-jpg",
    name: "PNG to JPG Converter",
    description: "Instantly convert transparent PNG images to solid JPG format directly in your browser.",
    shortDescription: "Convert PNG to JPG instantly",
    category: "Image Tools",
    icon: <IconWrapper><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><path d="M11 9h4a2 2 0 0 0 0-4h-4v8"/><path d="M7 15v-4h2"/><path d="M21 15v-4H17v8"/></IconWrapper>, // J P G
    keywords: ["png to jpg", "convert to jpg", "png converter", "image format converter"],
  },
  {
    slug: "jpg-to-png",
    name: "JPG to PNG Converter",
    description: "Losslessly convert standard JPG/JPEG images into the high-quality PNG format online.",
    shortDescription: "Convert JPG to PNG losslessly",
    category: "Image Tools",
    icon: <IconWrapper><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><path d="M8 9h4a2 2 0 0 1 0 4H8v4"/><path d="M16 17v-8"/><path d="M20 9h-2a2 2 0 0 0 0 4h2"/></IconWrapper>, // P N G
    keywords: ["jpg to png", "convert to png", "jpeg to png converter", "image converter"],
  },
  {
    slug: "webp-converter",
    name: "Convert to WEBP",
    description: "Modernize your website by converting PNG and JPG images to the Google WebP format for massive SEO gains.",
    shortDescription: "Convert images to WEBP format",
    category: "Image Tools",
    icon: <IconWrapper><path d="m15 15 6-6-6-6"/><path d="M3 9v6h6"/><path d="m3 15 6-6"/></IconWrapper>,
    keywords: ["webp converter", "convert to webp", "png to webp", "jpg to webp", "seo image format"],
  },
  {
    slug: "image-cropper",
    name: "Image Cropper",
    description: "Crop your images online instantly. Easily drag a crop box to remove unwanted areas or reframe your photos.",
    shortDescription: "Crop images online instantly",
    category: "Image Tools",
    icon: <IconWrapper><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/></IconWrapper>, // Crop
    keywords: ["image cropper", "crop image", "cut photo", "reframe image online"],
  },
  {
    slug: "color-extractor",
    name: "Color Extractor",
    description: "Extract beautiful color palettes from any image. Instantly get HEX and RGB codes by clicking anywhere on your photo.",
    shortDescription: "Extract colors from images",
    category: "Image Tools",
    icon: <IconWrapper><path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3-6 11.5"/><path d="M3 21 8.6 15.4"/><path d="m21 3-1.2 1.2"/></IconWrapper>, // Dropper/Pipette
    keywords: ["color extractor", "image color picker", "extract hex from image", "photo palette"],
  },
  {
    slug: "image-to-base64",
    name: "Image to Base64",
    description: "Convert any image into a Base64 encoded string. Perfect for developers looking to embed images directly into HTML or CSS.",
    shortDescription: "Convert images to Base64 strings",
    category: "Image Tools",
    icon: <IconWrapper><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></IconWrapper>, // Code brackets
    keywords: ["image to base64", "base64 image encoder", "convert image to string", "data uri generator"],
  },
  {
    slug: "jwt-decoder",
    name: "JWT Decoder",
    description: "Decode JSON Web Tokens (JWT) instantly. View the decoded header, payload, and verify signatures directly in your browser.",
    shortDescription: "Decode JSON Web Tokens securely",
    category: "Developer Tools",
    icon: <IconWrapper><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 7h10"/><path d="M7 12h10"/><path d="M7 17h10"/></IconWrapper>, // JWT Token visually represented
    keywords: ["jwt decoder", "decode jwt", "json web token", "jwt viewer", "jwt tool"],
  },
  {
    slug: "regex-tester",
    name: "Regex Tester",
    description: "Test and debug Regular Expressions in real-time. Automatically highlight pattern matches in your text strings.",
    shortDescription: "Test & debug regular expressions",
    category: "Developer Tools",
    icon: <IconWrapper><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.3 7l8.7 5 8.7-5"/><path d="M12 22V12"/></IconWrapper>, // Box/Regex abstract
    keywords: ["regex tester", "regular expression online", "regex matcher", "regex debug"],
  },
  {
    slug: "html-encoder",
    name: "HTML Encoder / Decoder",
    description: "Instantly encode or decode HTML entities. Prevent XSS vulnerabilities by converting dangerous characters into safe HTML code.",
    shortDescription: "Encode & decode HTML entities",
    category: "Developer Tools",
    icon: <IconWrapper><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></IconWrapper>,
    keywords: ["html encoder", "html decoder", "encode html entities", "xss prevent", "html escape"],
  },
  {
    slug: "css-minifier",
    name: "CSS Minifier",
    description: "Compress and minify your CSS code instantly. Remove comments, whitespace, and formatting to reduce file size and improve page load speed.",
    shortDescription: "Compress and minify CSS code",
    category: "Developer Tools",
    icon: <IconWrapper><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></IconWrapper>, // Compress icon
    keywords: ["css minifier", "compress css", "css compressor", "minify css online"],
  },
  {
    slug: "js-minifier",
    name: "JS Minifier",
    description: "Compress your JavaScript code online. Instantly remove comments and whitespace to optimize your JS files for faster website performance.",
    shortDescription: "Compress JavaScript files",
    category: "Developer Tools",
    icon: <IconWrapper><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></IconWrapper>, // JS Code + Compress
    keywords: ["js minifier", "compress javascript", "javascript minifier", "minify js online"],
  },
  {
    slug: "json-to-csv",
    name: "JSON to CSV Converter",
    description: "Convert JSON arrays into highly formatted CSV files. Automatically extract keys as headers and parse nested objects securely.",
    shortDescription: "Convert JSON arrays to CSV files",
    category: "Developer Tools",
    icon: <IconWrapper><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M8 13h2"/><path d="M8 17h2"/><path d="M14 13h2"/><path d="M14 17h2"/></IconWrapper>, // File table
    keywords: ["json to csv", "convert json to csv", "json to excel", "json parser"],
  },
  {
    slug: "csv-to-json",
    name: "CSV to JSON Converter",
    description: "Instantly convert CSV files or text into a structured JSON array. Automatically handles headers and quoted comma values perfectly.",
    shortDescription: "Convert CSV data to JSON array",
    category: "Developer Tools",
    icon: <IconWrapper><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></IconWrapper>, // Table to brackets
    keywords: ["csv to json", "convert csv to json", "excel to json", "csv parser"],
  },
  {
    slug: "coin-flip",
    name: "Coin Flip",
    description: "Flip a virtual coin online. A simple, 3D-animated heads or tails coin flipper for making quick decisions or settling disputes.",
    shortDescription: "Flip a virtual coin instantly",
    category: "Fun Tools",
    icon: <IconWrapper><circle cx="12" cy="12" r="10"/><path d="M12 8v8"/><path d="M8 12h8"/></IconWrapper>, // Coin / Circle
    keywords: ["coin flip", "flip a coin", "heads or tails", "random coin flipper"],
  },
  {
    slug: "dice-roller",
    name: "Dice Roller",
    description: "Roll virtual dice online. Choose to roll 1 to 6 dice simultaneously with beautiful animations and instant total sum calculations.",
    shortDescription: "Roll virtual 3D dice",
    category: "Fun Tools",
    icon: <IconWrapper><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><circle cx="15.5" cy="15.5" r="1.5"/><circle cx="15.5" cy="8.5" r="1.5"/><circle cx="8.5" cy="15.5" r="1.5"/><circle cx="12" cy="12" r="1.5"/></IconWrapper>, // Dice with 5 dots
    keywords: ["dice roller", "roll a die", "virtual dice", "random dice generator"],
  },
  {
    slug: "fake-name-generator",
    name: "Fake Name Generator",
    description: "Instantly generate random, realistic fake identities. Includes first name, last name, age, gender, and profession for testing or writing.",
    shortDescription: "Generate random fake identities",
    category: "Fun Tools",
    icon: <IconWrapper><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 7h10"/><path d="M7 12h10"/><path d="M7 17h6"/><circle cx="17" cy="17" r="2"/></IconWrapper>, // ID Card
    keywords: ["fake name generator", "random identity", "fake person", "random name generator"],
  },
  {
    slug: "would-you-rather",
    name: "Would You Rather",
    description: "Play the classic 'Would You Rather' game online. Over 50 fun, crazy, and difficult scenarios to choose from. See what others voted!",
    shortDescription: "Play 'Would You Rather'",
    category: "Fun Tools",
    icon: <IconWrapper><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/><path d="M9 12h.01"/><path d="M15 12h.01"/></IconWrapper>, // Two chat bubbles / Question
    keywords: ["would you rather", "would you rather game", "hard questions", "fun game online"],
  },
  {
    slug: "emi-calculator",
    name: "EMI Calculator",
    description: "Calculate your Equated Monthly Installment (EMI) for home, car, or personal loans instantly. View detailed repayment schedules.",
    shortDescription: "Calculate your monthly loan EMI",
    category: "Calculator Tools",
    icon: <IconWrapper><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></IconWrapper>,
    keywords: ["emi calculator", "loan emi", "monthly installment", "mortgage calculator"],
  },
  {
    slug: "scientific-calculator",
    name: "Scientific Calculator",
    description: "A free online scientific calculator with advanced mathematical functions including trigonometry, logarithms, and exponents.",
    shortDescription: "Advanced scientific calculator",
    category: "Calculator Tools",
    icon: <IconWrapper><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/></IconWrapper>,
    keywords: ["scientific calculator", "math calculator", "trigonometry calculator", "advanced calculator"],
  },
  {
    slug: "discount-calculator",
    name: "Discount Calculator",
    description: "Calculate the final price after a percentage discount and optionally apply tax. Find out exactly how much you're saving.",
    shortDescription: "Calculate final price after discount",
    category: "Calculator Tools",
    icon: <IconWrapper><circle cx="9" cy="9" r="2"/><circle cx="15" cy="15" r="2"/><line x1="18" x2="6" y1="6" y2="18"/></IconWrapper>,
    keywords: ["discount calculator", "percent off calculator", "sale price calculator", "markup calculator"],
  },
  {
    slug: "loan-calculator",
    name: "Loan Calculator",
    description: "Calculate loan payments, total interest, and see exactly how much your loan will cost you over time. Good for auto and personal loans.",
    shortDescription: "Calculate total loan costs",
    category: "Calculator Tools",
    icon: <IconWrapper><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></IconWrapper>,
    keywords: ["loan calculator", "auto loan calculator", "personal loan calculator", "interest calculator"],
  },
  {
    slug: "compound-interest-calculator",
    name: "Compound Interest Calculator",
    description: "Calculate how your money can grow over time with compound interest. See the magic of compounding on your investments.",
    shortDescription: "Calculate investment growth",
    category: "Calculator Tools",
    icon: <IconWrapper><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></IconWrapper>,
    keywords: ["compound interest calculator", "investment calculator", "apy calculator", "savings calculator"],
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
