"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function MetaTagGeneratorPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [keywords, setKeywords] = useState("");
  const [author, setAuthor] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [language, setLanguage] = useState("English");
  
  const [copied, setCopied] = useState(false);

  const generateCode = () => {
    const lines = [];
    lines.push(`<!-- Standard SEO -->`);
    lines.push(`<meta charset="UTF-8">`);
    if (title) lines.push(`<title>${title}</title>`);
    if (description) lines.push(`<meta name="description" content="${description}">`);
    if (keywords) lines.push(`<meta name="keywords" content="${keywords}">`);
    if (author) lines.push(`<meta name="author" content="${author}">`);
    if (language !== "No Language") lines.push(`<meta name="language" content="${language}">`);
    lines.push(`<meta name="viewport" content="width=device-width, initial-scale=1.0">`);
    
    lines.push(`\n<!-- Open Graph (Facebook, LinkedIn) -->`);
    lines.push(`<meta property="og:type" content="website">`);
    if (title) lines.push(`<meta property="og:title" content="${title}">`);
    if (description) lines.push(`<meta property="og:description" content="${description}">`);
    if (imageUrl) lines.push(`<meta property="og:image" content="${imageUrl}">`);
    
    lines.push(`\n<!-- Twitter Cards -->`);
    lines.push(`<meta name="twitter:card" content="${imageUrl ? 'summary_large_image' : 'summary'}">`);
    if (title) lines.push(`<meta name="twitter:title" content="${title}">`);
    if (description) lines.push(`<meta name="twitter:description" content="${description}">`);
    if (imageUrl) lines.push(`<meta name="twitter:image" content="${imageUrl}">`);

    return lines.join("\n");
  };

  const handleCopy = async () => {
    const code = generateCode();
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="Meta Tag Generator"
      description="Create perfectly formatted HTML meta tags and Open Graph elements for your website to boost your SEO and look great on social media."
      slug="meta-tag-generator"
      howToUse={[
        "Fill out the form fields on the left (Title, Description, Keywords, etc.).",
        "The HTML code block on the right will update instantly in real-time.",
        "Include an Image URL to automatically generate rich Open Graph and Twitter Card tags.",
        "Once you are happy with the preview, click 'Copy Code'.",
        "Paste the code into the `<head>` section of your website's HTML file.",
      ]}
      features={[
        "Generates standard HTML5 SEO meta tags",
        "Automatically creates Open Graph tags for Facebook, LinkedIn, and Discord",
        "Automatically creates Twitter Card tags for rich sharing on X",
        "Live-updating syntax highlighted preview",
        "100% Free and runs locally in your browser",
      ]}
      faqs={[
        {
          question: "What are meta tags?",
          answer:
            "Meta tags are hidden pieces of code in the `<head>` of your website. They tell search engines like Google what your website is about, which helps you rank higher in search results.",
        },
        {
          question: "What is Open Graph?",
          answer:
            "Open Graph (og:) is a protocol created by Facebook. It allows you to control exactly what title, description, and image appears when someone shares your website link on social media platforms like Facebook, Discord, and LinkedIn.",
        },
        {
          question: "How long should my Meta Description be?",
          answer:
            "Google typically truncates meta descriptions around 155-160 characters. Try to keep your description concise, engaging, and under 160 characters for the best SEO results.",
        },
      ]}
    >
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Form */}
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6 shadow-sm">
          <h2 className="text-xl font-bold text-foreground">Site Information</h2>
          
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-end">
              <label className="text-sm font-medium text-foreground">Site Title</label>
              <span className={`text-xs ${title.length > 60 ? 'text-danger' : 'text-muted-foreground'}`}>
                {title.length}/60 chars
              </span>
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="E.g., ToolPilot - Best Free Online Tools"
              className="w-full rounded-lg border border-input-border bg-input px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-end">
              <label className="text-sm font-medium text-foreground">Meta Description</label>
              <span className={`text-xs ${description.length > 160 ? 'text-danger' : 'text-muted-foreground'}`}>
                {description.length}/160 chars
              </span>
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief summary of your website to appear in Google search results..."
              className="w-full min-h-[100px] resize-y rounded-lg border border-input-border bg-input px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground">Keywords (comma separated)</label>
            <input
              type="text"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="e.g. tools, calculators, online utility"
              className="w-full rounded-lg border border-input-border bg-input px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground">Author</label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="e.g. John Doe or Company Name"
              className="w-full rounded-lg border border-input-border bg-input px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground">Open Graph Image URL</label>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/banner.jpg"
              className="w-full rounded-lg border border-input-border bg-input px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground">Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full rounded-lg border border-input-border bg-input px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50 cursor-pointer"
            >
              <option value="English">English</option>
              <option value="Spanish">Spanish</option>
              <option value="French">French</option>
              <option value="German">German</option>
              <option value="No Language">No Language tag</option>
            </select>
          </div>
          
          <button
            onClick={() => {
              setTitle(""); setDescription(""); setKeywords(""); setAuthor(""); setImageUrl(""); setLanguage("English");
            }}
            className="mt-2 text-sm font-medium text-muted-foreground hover:text-foreground self-start"
          >
            Reset Form
          </button>
        </div>

        {/* Output */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-foreground">Generated Code</h2>
            <button
              onClick={handleCopy}
              className="rounded-lg bg-primary/10 px-4 py-2 text-sm font-bold text-primary hover:bg-primary/20 transition-colors"
            >
              {copied ? "Copied!" : "Copy Code"}
            </button>
          </div>
          
          <div className="flex-1 w-full overflow-x-auto rounded-xl border border-border bg-[#0d1117] p-4 shadow-sm custom-scrollbar relative">
            <pre className="font-mono text-sm leading-relaxed text-[#c9d1d9] whitespace-pre-wrap break-all">
              {generateCode().split("\n").map((line, i) => {
                if (line.startsWith("<!--")) {
                  return <div key={i} className="text-[#8b949e]">{line}</div>;
                }
                return <div key={i}>{line}</div>;
              })}
            </pre>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
