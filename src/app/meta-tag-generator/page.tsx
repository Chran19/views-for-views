"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function MetaTagGeneratorPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [keywords, setKeywords] = useState("");
  const [author, setAuthor] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [siteUrl, setSiteUrl] = useState("");
  const [language, setLanguage] = useState("English");
  
  const [robotsIndex, setRobotsIndex] = useState(true);
  const [robotsFollow, setRobotsFollow] = useState(true);
  
  const [copied, setCopied] = useState(false);
  const [previewTab, setPreviewTab] = useState<"google" | "twitter" | "facebook">("google");

  const generateCode = () => {
    const lines = [];
    lines.push(`<!-- Standard SEO -->`);
    lines.push(`<meta charset="UTF-8">`);
    if (title) lines.push(`<title>${title}</title>`);
    if (description) lines.push(`<meta name="description" content="${description}">`);
    if (keywords) lines.push(`<meta name="keywords" content="${keywords}">`);
    if (author) lines.push(`<meta name="author" content="${author}">`);
    if (language !== "No Language") lines.push(`<meta name="language" content="${language}">`);
    if (siteUrl) lines.push(`<link rel="canonical" href="${siteUrl}">`);
    lines.push(`<meta name="viewport" content="width=device-width, initial-scale=1.0">`);
    
    // Robots
    const indexStr = robotsIndex ? "index" : "noindex";
    const followStr = robotsFollow ? "follow" : "nofollow";
    lines.push(`<meta name="robots" content="${indexStr}, ${followStr}">`);
    
    lines.push(`\n<!-- Open Graph (Facebook, LinkedIn) -->`);
    lines.push(`<meta property="og:type" content="website">`);
    if (siteUrl) lines.push(`<meta property="og:url" content="${siteUrl}">`);
    if (title) lines.push(`<meta property="og:title" content="${title}">`);
    if (description) lines.push(`<meta property="og:description" content="${description}">`);
    if (imageUrl) lines.push(`<meta property="og:image" content="${imageUrl}">`);
    
    lines.push(`\n<!-- Twitter Cards -->`);
    lines.push(`<meta name="twitter:card" content="${imageUrl ? 'summary_large_image' : 'summary'}">`);
    if (siteUrl) lines.push(`<meta property="twitter:url" content="${siteUrl}">`);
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

  const clearAll = () => {
     setTitle(""); setDescription(""); setKeywords(""); setAuthor(""); setImageUrl(""); setSiteUrl(""); setLanguage("English");
     setRobotsIndex(true); setRobotsFollow(true);
  };

  // Truncation helpers for previews
  const previewTitle = title || "Your Page Title Goes Here";
  const previewDesc = description || "Your meta description will appear here. It should be an engaging summary of your webpage's content, typically between 150 and 160 characters long.";
  const previewUrl = siteUrl || "https://example.com";
  const previewDomain = previewUrl.replace(/^https?:\/\//, '').split('/')[0];

  return (
    <ToolLayout
      title="Advanced Meta Tag Generator"
      description="Create perfectly formatted HTML meta tags, Open Graph elements, and Twitter Cards. Preview how your site will look on Google, Facebook, and Twitter."
      slug="meta-tag-generator"
      howToUse={[
        "Step 1: Fill out the basic site information (Title, Description, Canonical URL).",
        "Step 2: Add an Image URL to generate rich social media preview cards.",
        "Step 3: Toggle search engine crawler rules using the Robots Index/Follow settings.",
        "Step 4: Use the 'Visual Preview' tabs to see exactly how your link will appear on Google or Twitter.",
        "Step 5: Review the generated HTML block, then click 'Copy Code'.",
        "Step 6: Paste the code directly into the `<head>` section of your website."
      ]}
      features={[
        "Live Social Previews: See exactly how your site looks on Google Search, Twitter, and Facebook.",
        "Open Graph (og:): Automatically constructs tags for rich previews on Facebook, Discord, and LinkedIn.",
        "Twitter Cards: Generates `summary_large_image` tags for massive, eye-catching image previews on X.",
        "Robots & Crawlers: Easily toggle NoIndex and NoFollow tags to hide pages from search engines.",
        "Canonical URLs: Prevents duplicate content penalties by setting a primary URL.",
        "Character Tracking: Built-in character limits help you avoid Google truncating your titles.",
        "100% Client-Side Privacy: No data is saved to a server."
      ]}
      faqs={[
        {
          question: "What is Open Graph (og:)?",
          answer: "Open Graph is a protocol originally created by Facebook. It allows you to control exactly what title, description, and preview image appears when someone shares your link on social media (Facebook, Discord, Slack). Without these tags, the platform will randomly guess what to display."
        },
        {
          question: "How long should my Meta Description be?",
          answer: "Google typically truncates (cuts off) meta descriptions around 155-160 characters. Our tool includes color-coded character counters to ensure your description remains concise and under the limit."
        },
        {
          question: "What is NoIndex and NoFollow?",
          answer: "These are instructions for search engine bots. 'Index' means Google should add the page to search results. 'NoIndex' tells Google to hide it. 'Follow' tells Google to crawl the links on the page, while 'NoFollow' tells them to ignore the links."
        },
        {
          question: "What makes a good Open Graph Image?",
          answer: "For the best social media previews, your Open Graph image should be exactly 1200 x 630 pixels and hosted on a public absolute URL (e.g., https://yoursite.com/banner.jpg). This ensures it displays as a large, eye-catching card."
        }
      ]}
    >
      <div className="flex flex-col xl:flex-row gap-8 w-full max-w-7xl mx-auto">
        
        {/* Left Column: Form */}
        <div className="flex flex-col gap-6 flex-1 max-w-2xl">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
             <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
                <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                   <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M10 13a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/><path d="M10.4 12.6a4 4 0 1 1-2.8 0"/></svg>
                   Site Information
                </h2>
                <button onClick={clearAll} className="text-xs font-bold text-muted-foreground hover:text-danger transition-colors">Clear All</button>
             </div>
             
             <div className="grid gap-5">
               {/* Site Title */}
               <div className="flex flex-col gap-2">
                 <div className="flex justify-between items-end px-1">
                   <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Page Title</label>
                   <span className={`text-xs font-bold ${title.length > 60 ? 'text-danger' : title.length > 50 ? 'text-warning' : 'text-success'}`}>
                     {title.length}/60
                   </span>
                 </div>
                 <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. ToolPilot - Best Free Online Tools" className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-sm font-medium text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-inner" />
               </div>

               {/* Description */}
               <div className="flex flex-col gap-2">
                 <div className="flex justify-between items-end px-1">
                   <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Meta Description</label>
                   <span className={`text-xs font-bold ${description.length > 160 ? 'text-danger' : description.length > 140 ? 'text-warning' : 'text-success'}`}>
                     {description.length}/160
                   </span>
                 </div>
                 <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="A compelling 1-2 sentence summary of this specific webpage..." className="w-full min-h-[100px] resize-y rounded-xl border border-input-border bg-input px-4 py-3 text-sm font-medium leading-relaxed text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-inner custom-scrollbar" />
               </div>

               {/* Canonical & Image */}
               <div className="grid sm:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider pl-1">Canonical URL</label>
                    <input type="text" value={siteUrl} onChange={(e) => setSiteUrl(e.target.value)} placeholder="https://yoursite.com/page" className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-sm font-medium text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-inner" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider pl-1">Social Image URL</label>
                    <input type="text" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://.../banner.jpg" className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-sm font-medium text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-inner" />
                  </div>
               </div>

               {/* Advanced details */}
               <div className="grid sm:grid-cols-3 gap-5">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider pl-1">Author</label>
                    <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="John Doe" className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-sm font-medium text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-inner" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider pl-1">Keywords</label>
                    <input type="text" value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder="tools, online" className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-sm font-medium text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-inner" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider pl-1">Language</label>
                    <select value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-sm font-medium text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-inner cursor-pointer">
                      <option value="English">English</option>
                      <option value="Spanish">Spanish</option>
                      <option value="French">French</option>
                      <option value="German">German</option>
                      <option value="No Language">No Language</option>
                    </select>
                  </div>
               </div>

               {/* Robots settings */}
               <div className="flex flex-col gap-2 mt-2 pt-5 border-t border-border">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider pl-1 mb-2">Search Engine Crawlers (Robots)</label>
                  <div className="flex flex-wrap gap-4">
                     <label className="flex cursor-pointer items-center gap-3 group bg-surface px-4 py-2 rounded-xl border border-border shadow-sm">
                       <input type="checkbox" checked={robotsIndex} onChange={(e) => setRobotsIndex(e.target.checked)} className="h-5 w-5 accent-primary cursor-pointer transition-transform group-active:scale-90" />
                       <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">Allow Indexing (Index)</span>
                     </label>
                     <label className="flex cursor-pointer items-center gap-3 group bg-surface px-4 py-2 rounded-xl border border-border shadow-sm">
                       <input type="checkbox" checked={robotsFollow} onChange={(e) => setRobotsFollow(e.target.checked)} className="h-5 w-5 accent-primary cursor-pointer transition-transform group-active:scale-90" />
                       <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">Crawl Links (Follow)</span>
                     </label>
                  </div>
               </div>

             </div>
          </div>
        </div>

        {/* Right Column: Preview & Output */}
        <div className="flex flex-col gap-6 flex-1 min-w-[300px]">
          
          {/* Visual Previews */}
          <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm flex flex-col">
             <div className="flex bg-surface border-b border-border">
                <button onClick={() => setPreviewTab("google")} className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${previewTab === "google" ? "text-primary border-b-2 border-primary bg-card" : "text-muted-foreground hover:bg-muted"}`}>Google Search</button>
                <button onClick={() => setPreviewTab("twitter")} className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${previewTab === "twitter" ? "text-primary border-b-2 border-primary bg-card" : "text-muted-foreground hover:bg-muted"}`}>Twitter (X)</button>
                <button onClick={() => setPreviewTab("facebook")} className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${previewTab === "facebook" ? "text-primary border-b-2 border-primary bg-card" : "text-muted-foreground hover:bg-muted"}`}>Facebook</button>
             </div>

             <div className="p-6 bg-white dark:bg-[#202124] min-h-[200px] flex items-center justify-center">
                {/* Google Preview */}
                {previewTab === "google" && (
                   <div className="w-full max-w-lg font-sans text-left">
                      <div className="text-[14px] text-[#202124] dark:text-[#dadce0] flex items-center gap-2 mb-1">
                         <div className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded-full flex-shrink-0"></div>
                         <div className="leading-tight">
                            <span className="block text-[14px] text-[#202124] dark:text-[#dadce0] truncate max-w-[280px]">{previewDomain || 'example.com'}</span>
                            <span className="block text-[12px] text-[#4d5156] dark:text-[#bdc1c6] truncate max-w-[280px]">{previewUrl}</span>
                         </div>
                      </div>
                      <div className="text-[20px] text-[#1a0dab] dark:text-[#8ab4f8] cursor-pointer hover:underline truncate mb-1" style={{fontFamily: 'arial, sans-serif'}}>{previewTitle}</div>
                      <div className="text-[14px] text-[#4d5156] dark:text-[#bdc1c6] leading-[1.58] line-clamp-2" style={{fontFamily: 'arial, sans-serif'}}>{previewDesc}</div>
                   </div>
                )}

                {/* Twitter Preview */}
                {previewTab === "twitter" && (
                   <div className="w-full max-w-sm rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden font-sans text-left bg-white dark:bg-black cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
                      <div className="w-full h-[180px] bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-center overflow-hidden">
                         {imageUrl ? <img src={imageUrl} alt="Card Preview" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} /> : <span className="text-gray-400">No Image</span>}
                      </div>
                      <div className="p-3">
                         <div className="text-[15px] text-gray-500 dark:text-gray-400 mb-0.5 truncate">{previewDomain || 'example.com'}</div>
                         <div className="text-[15px] font-bold text-black dark:text-white truncate">{previewTitle}</div>
                         <div className="text-[15px] text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2 leading-snug">{previewDesc}</div>
                      </div>
                   </div>
                )}

                {/* Facebook Preview */}
                {previewTab === "facebook" && (
                   <div className="w-full max-w-md bg-[#f0f2f5] dark:bg-[#18191a] font-sans text-left">
                      <div className="rounded-t-none sm:rounded-t-lg w-full h-[220px] bg-gray-200 dark:bg-gray-700 overflow-hidden border border-b-0 border-gray-300 dark:border-gray-700 flex items-center justify-center">
                         {imageUrl ? <img src={imageUrl} alt="Open Graph" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} /> : <span className="text-gray-400">No Image</span>}
                      </div>
                      <div className="bg-white dark:bg-[#242526] p-3 border border-gray-300 dark:border-gray-700 rounded-b-none sm:rounded-b-lg">
                         <div className="text-[12px] uppercase text-[#606770] dark:text-[#b0b3b8] mb-1 truncate tracking-wider">{previewDomain || 'EXAMPLE.COM'}</div>
                         <div className="text-[16px] font-bold text-[#1c1e21] dark:text-[#e4e6eb] truncate mb-1">{previewTitle}</div>
                         <div className="text-[14px] text-[#606770] dark:text-[#b0b3b8] line-clamp-1">{previewDesc}</div>
                      </div>
                   </div>
                )}
             </div>
          </div>

          {/* Code Output */}
          <div className="flex flex-col gap-3 flex-1">
             <div className="flex items-center justify-between px-1">
               <label className="text-sm font-bold text-foreground">Generated HTML Code</label>
               <button onClick={handleCopy} className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${copied ? 'bg-success/20 text-success' : 'bg-primary/10 text-primary hover:bg-primary/20'}`}>
                  {copied ? "Copied!" : "Copy Code"}
               </button>
             </div>
             <div className="flex-1 w-full rounded-2xl border border-border bg-[#0d1117] p-5 shadow-inner custom-scrollbar relative overflow-hidden">
               <pre className="font-mono text-sm leading-relaxed whitespace-pre-wrap break-all h-full overflow-y-auto">
                 {generateCode().split("\n").map((line, i) => {
                   if (line.startsWith("<!--")) {
                     return <div key={i} className="text-[#8b949e] italic">{line}</div>;
                   }
                   if (line === "") return <div key={i} className="h-4"></div>;
                   
                   // Very basic syntax highlighting for meta tags
                   const highlightedLine = line
                     .replace(/</g, "&lt;")
                     .replace(/>/g, "&gt;")
                     .replace(/(&lt;meta|&lt;title|&lt;\/title&gt;|&lt;link)/g, "<span class='text-[#7ee787]'>$1</span>")
                     .replace(/(name=|content=|charset=|property=|rel=|href=)/g, "<span class='text-[#79c0ff]'>$1</span>")
                     .replace(/"([^"]*)"/g, "<span class='text-[#a5d6ff]'>\"$1\"</span>");

                   return <div key={i} dangerouslySetInnerHTML={{ __html: highlightedLine }}></div>;
                 })}
               </pre>
             </div>
          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
