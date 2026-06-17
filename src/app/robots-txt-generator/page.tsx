"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function RobotsTxtGeneratorTool() {
  const [defaultRule, setDefaultRule] = useState<"allow" | "disallow">("allow");
  const [crawlDelay, setCrawlDelay] = useState("");
  const [sitemapUrl, setSitemapUrl] = useState("");
  
  // Custom Bots
  const [googleBot, setGoogleBot] = useState("default");
  const [bingBot, setBingBot] = useState("default");
  const [yandexBot, setYandexBot] = useState("default");
  const [baiduBot, setBaiduBot] = useState("default");

  // Directories
  const [disallowedDirs, setDisallowedDirs] = useState<string>("/cgi-bin/\n/tmp/\n/admin/");
  
  const [generatedTxt, setGeneratedTxt] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let txt = "";

    // Default User-agent
    txt += "User-agent: *\n";
    if (defaultRule === "disallow") {
      txt += "Disallow: /\n";
    } else {
      // If default is allow, we just add the custom restricted directories
      if (crawlDelay) {
        txt += `Crawl-delay: ${crawlDelay}\n`;
      }
      
      const dirs = disallowedDirs.split("\n").filter(d => d.trim() !== "");
      dirs.forEach(dir => {
        txt += `Disallow: ${dir.trim()}\n`;
      });
    }

    // Custom Bots
    const addBotRule = (botName: string, botRule: string) => {
      if (botRule !== "default") {
        txt += `\nUser-agent: ${botName}\n`;
        if (botRule === "allow") {
          txt += "Disallow:\n"; // Empty Disallow means Allow All
        } else if (botRule === "disallow") {
          txt += "Disallow: /\n";
        }
      }
    };

    addBotRule("Googlebot", googleBot);
    addBotRule("Bingbot", bingBot);
    addBotRule("Yandex", yandexBot);
    addBotRule("Baiduspider", baiduBot);

    // Sitemap
    if (sitemapUrl) {
      txt += `\nSitemap: ${sitemapUrl}`;
    }

    setGeneratedTxt(txt);
  }, [defaultRule, crawlDelay, sitemapUrl, googleBot, bingBot, yandexBot, baiduBot, disallowedDirs]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedTxt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadFile = () => {
    const blob = new Blob([generatedTxt], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "robots.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout
      title="Robots.txt Generator"
      description="Easily generate a robots.txt file to control how search engines crawl your website. Create perfectly formatted directives instantly."
      slug="robots-txt-generator"
      howToUse={[
        "Select the default crawling rule for all search engines.",
        "Add any specific directories you want to block (e.g. /admin/).",
        "Set custom rules for specific search engines like Googlebot or Bingbot.",
        "Enter your XML Sitemap URL (optional but recommended).",
        "Copy or download your generated robots.txt file."
      ]}
      features={[
        "Live preview of the robots.txt file",
        "Supports custom rules for major search engine bots",
        "Includes Crawl-delay and Sitemap directives",
        "One-click copy and download"
      ]}
      faqs={[
        {
          question: "What is a robots.txt file?",
          answer: "A robots.txt file tells search engine crawlers which URLs the crawler can access on your site. This is used mainly to avoid overloading your site with requests."
        },
        {
          question: "Where should I put the robots.txt file?",
          answer: "The robots.txt file must be placed in the top-level directory of your website host. For example, if your site is www.example.com, the file should be at www.example.com/robots.txt."
        },
        {
          question: "Does robots.txt hide my page from search results?",
          answer: "No. While it stops crawlers from reading the page, if the page is linked from somewhere else on the web, it might still appear in search results without a description. Use a 'noindex' meta tag to completely hide a page."
        }
      ]}
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          
          <div className="rounded-xl border border-border bg-surface p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-foreground mb-4 border-b border-border pb-2">Global Settings</h3>
            
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">Default Access (All Robots)</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setDefaultRule("allow")}
                    className={`p-3 text-center rounded-xl border transition-colors ${
                      defaultRule === "allow" 
                        ? "border-success bg-success/10 text-success font-medium ring-1 ring-success" 
                        : "border-border text-muted-foreground hover:border-foreground"
                    }`}
                  >
                    Allow All
                  </button>
                  <button
                    onClick={() => setDefaultRule("disallow")}
                    className={`p-3 text-center rounded-xl border transition-colors ${
                      defaultRule === "disallow" 
                        ? "border-destructive bg-destructive/10 text-destructive font-medium ring-1 ring-destructive" 
                        : "border-border text-muted-foreground hover:border-foreground"
                    }`}
                  >
                    Disallow All
                  </button>
                </div>
              </div>

              {defaultRule === "allow" && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Restricted Directories</label>
                  <p className="text-xs text-muted-foreground mb-2">Paths to block from crawlers (one per line). Start and end with a forward slash.</p>
                  <textarea
                    value={disallowedDirs}
                    onChange={(e) => setDisallowedDirs(e.target.value)}
                    className="w-full h-[100px] rounded-xl border border-border bg-surface p-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="/admin/\n/private/"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Crawl Delay</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 10"
                    value={crawlDelay}
                    onChange={(e) => setCrawlDelay(e.target.value)}
                    className="w-full rounded-xl border border-border bg-surface px-4 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Sitemap URL</label>
                  <input
                    type="url"
                    placeholder="https://example.com/sitemap.xml"
                    value={sitemapUrl}
                    onChange={(e) => setSitemapUrl(e.target.value)}
                    className="w-full rounded-xl border border-border bg-surface px-4 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-foreground mb-4 border-b border-border pb-2">Custom Bot Rules</h3>
            <div className="space-y-4">
              {[
                { name: "Googlebot", state: googleBot, setter: setGoogleBot },
                { name: "Bingbot", state: bingBot, setter: setBingBot },
                { name: "Yandex", state: yandexBot, setter: setYandexBot },
                { name: "Baiduspider", state: baiduBot, setter: setBaiduBot },
              ].map(bot => (
                <div key={bot.name} className="flex items-center justify-between">
                  <label className="text-sm font-medium text-foreground">{bot.name}</label>
                  <select
                    value={bot.state}
                    onChange={(e) => bot.setter(e.target.value)}
                    className="rounded-lg border border-border bg-surface px-3 py-1.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary w-32"
                  >
                    <option value="default">Default</option>
                    <option value="allow">Allow All</option>
                    <option value="disallow">Refuse All</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="sticky top-6 rounded-xl border border-border bg-surface p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4 border-b border-border pb-2">
              <h3 className="font-semibold text-foreground">Preview</h3>
              <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded">robots.txt</span>
            </div>
            
            <pre className="p-4 rounded-xl border border-border/50 bg-muted/30 text-sm font-mono overflow-x-auto min-h-[300px] text-foreground">
              {generatedTxt}
            </pre>

            <div className="mt-6 flex flex-col gap-3">
              <button
                onClick={downloadFile}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download File
              </button>
              <button
                onClick={copyToClipboard}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-3 font-semibold text-foreground hover:bg-muted transition-colors"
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
