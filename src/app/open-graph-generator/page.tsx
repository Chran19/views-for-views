"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function OpenGraphGeneratorTool() {
  const [title, setTitle] = useState("Awesome Article Title Goes Here");
  const [description, setDescription] = useState("This is a compelling description of the content that encourages users to click the link when they see it on their social media feed.");
  const [url, setUrl] = useState("https://example.com/article");
  const [imageUrl, setImageUrl] = useState("https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80");
  const [type, setType] = useState("website");
  const [siteName, setSiteName] = useState("My Awesome Site");
  const [twitterCard, setTwitterCard] = useState("summary_large_image");
  const [twitterHandle, setTwitterHandle] = useState("@myhandle");

  const [generatedTags, setGeneratedTags] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let tags = `<!-- Standard Meta Tags -->\n`;
    tags += `<title>${title}</title>\n`;
    tags += `<meta name="description" content="${description}" />\n\n`;

    tags += `<!-- Open Graph / Facebook -->\n`;
    tags += `<meta property="og:type" content="${type}" />\n`;
    tags += `<meta property="og:url" content="${url}" />\n`;
    tags += `<meta property="og:title" content="${title}" />\n`;
    tags += `<meta property="og:description" content="${description}" />\n`;
    if (imageUrl) tags += `<meta property="og:image" content="${imageUrl}" />\n`;
    if (siteName) tags += `<meta property="og:site_name" content="${siteName}" />\n`;

    tags += `\n<!-- Twitter -->\n`;
    tags += `<meta name="twitter:card" content="${twitterCard}" />\n`;
    tags += `<meta name="twitter:url" content="${url}" />\n`;
    tags += `<meta name="twitter:title" content="${title}" />\n`;
    tags += `<meta name="twitter:description" content="${description}" />\n`;
    if (imageUrl) tags += `<meta name="twitter:image" content="${imageUrl}" />\n`;
    if (twitterHandle) {
      const handle = twitterHandle.startsWith('@') ? twitterHandle : `@${twitterHandle}`;
      tags += `<meta name="twitter:site" content="${handle}" />\n`;
    }

    setGeneratedTags(tags.trim());
  }, [title, description, url, imageUrl, type, siteName, twitterCard, twitterHandle]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedTags);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="Open Graph Tag Generator"
      description="Generate Open Graph (OG) meta tags to make your shared links look perfect on Facebook, Twitter, and LinkedIn."
      slug="open-graph-generator"
      howToUse={[
        "Fill in your page's Title, Description, and URL.",
        "Add an Image URL to make your link stand out on social feeds.",
        "Select the appropriate content Type and Twitter Card format.",
        "Check the visual preview to see how your link will appear.",
        "Copy the generated HTML tags and paste them inside your <head>."
      ]}
      features={[
        "Generates Facebook (OG) and Twitter meta tags",
        "Live visual preview of social media cards",
        "Includes standard SEO meta tags",
        "One-click copy to clipboard"
      ]}
      faqs={[
        {
          question: "What are Open Graph tags?",
          answer: "Open Graph tags are snippets of code that control how URLs are displayed when shared on social media. They dictate the title, description, and image shown in the preview card."
        },
        {
          question: "What size should my Open Graph image be?",
          answer: "For the best display on high-resolution devices, we recommend using an image that is 1200 x 630 pixels. Keep the file size under 8MB."
        },
        {
          question: "Why do I need Twitter tags if I have OG tags?",
          answer: "While Twitter can fall back to Open Graph tags, explicitly defining Twitter Card tags (especially 'twitter:card') ensures Twitter formats your preview exactly as you want it (e.g., as a large image)."
        }
      ]}
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-5">
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              maxLength={60}
            />
            <p className="mt-1 text-xs text-muted-foreground text-right">{title.length}/60</p>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary h-24 resize-none"
              maxLength={160}
            />
            <p className="mt-1 text-xs text-muted-foreground text-right">{description.length}/160</p>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">Image URL</label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="https://example.com/image.jpg"
            />
            <p className="mt-1 text-xs text-muted-foreground">Recommended size: 1200x630px</p>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">Page URL</label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">Site Name</label>
              <input
                type="text"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="website">Website</option>
                <option value="article">Article</option>
                <option value="profile">Profile</option>
                <option value="book">Book</option>
                <option value="video.other">Video</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">Twitter Card</label>
              <select
                value={twitterCard}
                onChange={(e) => setTwitterCard(e.target.value)}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="summary_large_image">Large Image</option>
                <option value="summary">Small Image (Summary)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">Twitter Handle</label>
              <input
                type="text"
                value={twitterHandle}
                onChange={(e) => setTwitterHandle(e.target.value)}
                placeholder="@username"
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6 flex flex-col">
          {/* Visual Preview */}
          <div className="rounded-xl border border-border bg-surface p-6 shadow-sm">
            <h3 className="font-semibold text-foreground mb-4">Social Preview</h3>
            
            <div className="max-w-[500px] mx-auto rounded-xl border border-border/50 overflow-hidden bg-background shadow-sm hover:shadow-md transition-shadow">
              {imageUrl && (
                <div className={`w-full overflow-hidden bg-muted flex items-center justify-center ${twitterCard === 'summary' ? 'h-[150px]' : 'h-[260px]'}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={imageUrl} 
                    alt={title} 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 1200 630" fill="%23f3f4f6"><rect width="1200" height="630" fill="%23f3f4f6"/><text x="50%" y="50%" font-family="sans-serif" font-size="48" fill="%239ca3af" text-anchor="middle" dominant-baseline="middle">Invalid Image URL</text></svg>';
                    }}
                  />
                </div>
              )}
              <div className="p-4">
                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 truncate">
                  {new URL(url || 'https://example.com').hostname.replace('www.', '')}
                </div>
                <div className="text-base font-semibold text-foreground leading-snug line-clamp-2 mb-1">
                  {title || "Page Title"}
                </div>
                <div className="text-sm text-muted-foreground line-clamp-2">
                  {description || "Page description"}
                </div>
              </div>
            </div>
          </div>

          {/* Code Output */}
          <div className="rounded-xl border border-border bg-surface p-6 shadow-sm flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-4 border-b border-border pb-2">
              <h3 className="font-semibold text-foreground">Generated HTML</h3>
              <button
                onClick={copyToClipboard}
                className="text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
              >
                {copied ? "Copied!" : "Copy All"}
              </button>
            </div>
            
            <pre className="flex-1 p-4 rounded-xl border border-border/50 bg-muted/30 text-xs font-mono overflow-auto text-foreground">
              {generatedTags}
            </pre>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
