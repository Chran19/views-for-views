"use client";

import React, { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function XmlSitemapGeneratorTool() {
  const [urlsInput, setUrlsInput] = useState("");
  const [lastMod, setLastMod] = useState(new Date().toISOString().split("T")[0]);
  const [changeFreq, setChangeFreq] = useState("weekly");
  const [priority, setPriority] = useState("0.8");
  
  const [generatedXml, setGeneratedXml] = useState("");
  const [copied, setCopied] = useState(false);

  const generateSitemap = () => {
    const urls = urlsInput.split("\n").map(u => u.trim()).filter(u => u !== "");
    
    if (urls.length === 0) {
      setGeneratedXml("");
      return;
    }

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

    urls.forEach(url => {
      // Ensure absolute URL (basic validation)
      let finalUrl = url;
      if (!/^https?:\/\//i.test(finalUrl)) {
        finalUrl = "https://" + finalUrl;
      }

      xml += `  <url>\n`;
      xml += `    <loc>${finalUrl}</loc>\n`;
      if (lastMod) {
        xml += `    <lastmod>${lastMod}</lastmod>\n`;
      }
      if (changeFreq !== "none") {
        xml += `    <changefreq>${changeFreq}</changefreq>\n`;
      }
      if (priority !== "none") {
        xml += `    <priority>${priority}</priority>\n`;
      }
      xml += `  </url>\n`;
    });

    xml += `</urlset>`;
    setGeneratedXml(xml);
  };

  // Auto-generate when inputs change if there are URLs
  React.useEffect(() => {
    generateSitemap();
  }, [urlsInput, lastMod, changeFreq, priority]);

  const copyToClipboard = () => {
    if (!generatedXml) return;
    navigator.clipboard.writeText(generatedXml);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadFile = () => {
    if (!generatedXml) return;
    const blob = new Blob([generatedXml], { type: "text/xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "sitemap.xml";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout
      title="XML Sitemap Generator"
      description="Create an XML sitemap for your website instantly from a list of URLs. Help search engines discover and index your pages faster."
      slug="xml-sitemap-generator"
      howToUse={[
        "Paste your list of URLs into the text area (one per line).",
        "Set the default Last Modified date, Change Frequency, and Priority.",
        "Your XML sitemap will be generated automatically in the preview window.",
        "Copy the XML or download it directly as a sitemap.xml file."
      ]}
      features={[
        "Generates clean, schema-compliant XML",
        "Processes instantly in your browser",
        "Supports custom tags (lastmod, changefreq, priority)",
        "Handles thousands of URLs quickly"
      ]}
      faqs={[
        {
          question: "What is an XML Sitemap?",
          answer: "An XML sitemap is a file that lists a website's essential pages, making sure Google and other search engines can find and crawl them all."
        },
        {
          question: "Where do I submit my sitemap?",
          answer: "You should submit your generated sitemap.xml file to Google Search Console and Bing Webmaster Tools. You should also link to it in your robots.txt file."
        },
        {
          question: "How many URLs can I include?",
          answer: "The official protocol limits a single sitemap to 50,000 URLs and an uncompressed file size of 50MB. If you have more, you need a sitemap index file."
        }
      ]}
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <label className="font-semibold text-foreground flex items-center justify-between">
              <span>List of URLs</span>
              {urlsInput.split("\n").filter(u => u.trim() !== "").length > 0 && (
                <span className="text-xs font-normal text-muted-foreground bg-muted px-2 py-1 rounded">
                  {urlsInput.split("\n").filter(u => u.trim() !== "").length} URLs
                </span>
              )}
            </label>
            <p className="text-xs text-muted-foreground">Paste one URL per line.</p>
            <textarea
              value={urlsInput}
              onChange={(e) => setUrlsInput(e.target.value)}
              className="w-full h-[300px] rounded-xl border border-border bg-surface p-4 text-sm font-mono focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary whitespace-nowrap overflow-x-auto"
              placeholder="https://example.com/&#10;https://example.com/about&#10;https://example.com/contact"
            />
          </div>

          <div className="rounded-xl border border-border bg-surface p-5 shadow-sm space-y-4">
            <h3 className="font-semibold text-foreground text-sm border-b border-border pb-2">Global Settings (Applies to all URLs)</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-foreground">Last Modified (lastmod)</label>
                <input
                  type="date"
                  value={lastMod}
                  onChange={(e) => setLastMod(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-foreground">Change Frequency (changefreq)</label>
                <select
                  value={changeFreq}
                  onChange={(e) => setChangeFreq(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="none">None</option>
                  <option value="always">Always</option>
                  <option value="hourly">Hourly</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                  <option value="never">Never</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-foreground">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="none">None</option>
                  <option value="1.0">1.0 (High)</option>
                  <option value="0.9">0.9</option>
                  <option value="0.8">0.8</option>
                  <option value="0.7">0.7</option>
                  <option value="0.6">0.6</option>
                  <option value="0.5">0.5 (Medium)</option>
                  <option value="0.4">0.4</option>
                  <option value="0.3">0.3</option>
                  <option value="0.2">0.2</option>
                  <option value="0.1">0.1</option>
                  <option value="0.0">0.0 (Low)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="sticky top-6 rounded-xl border border-border bg-surface p-6 shadow-sm flex flex-col h-full lg:h-[calc(100vh-200px)] lg:max-h-[600px]">
            <div className="flex items-center justify-between mb-4 border-b border-border pb-2">
              <h3 className="font-semibold text-foreground">Generated XML</h3>
              <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded">sitemap.xml</span>
            </div>
            
            <pre className="flex-1 p-4 rounded-xl border border-border/50 bg-muted/30 text-xs font-mono overflow-auto text-foreground">
              {generatedXml || '<!-- Enter URLs on the left to generate XML -->'}
            </pre>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                onClick={downloadFile}
                disabled={!generatedXml}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download XML
              </button>
              <button
                onClick={copyToClipboard}
                disabled={!generatedXml}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-3 font-semibold text-foreground hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {copied ? (
                  <>
                    <svg className="h-5 w-5 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-success">Copied!</span>
                  </>
                ) : (
                  <>
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                    </svg>
                    Copy to Clipboard
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
