"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

type SchemaType = "Article" | "Organization" | "FAQPage";

export default function SchemaMarkupGeneratorTool() {
  const [schemaType, setSchemaType] = useState<SchemaType>("Article");
  
  // Article State
  const [articleTitle, setArticleTitle] = useState("");
  const [articleImage, setArticleImage] = useState("");
  const [articleAuthor, setArticleAuthor] = useState("");
  const [articlePublisher, setArticlePublisher] = useState("");
  const [articlePublisherLogo, setArticlePublisherLogo] = useState("");
  const [articleDatePub, setArticleDatePub] = useState("");

  // Organization State
  const [orgName, setOrgName] = useState("");
  const [orgUrl, setOrgUrl] = useState("");
  const [orgLogo, setOrgLogo] = useState("");
  const [orgContactType, setOrgContactType] = useState("Customer Service");
  const [orgPhone, setOrgPhone] = useState("");

  // FAQ State
  const [faqs, setFaqs] = useState([{ question: "", answer: "" }]);

  const [generatedJson, setGeneratedJson] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let schema: any = {
      "@context": "https://schema.org"
    };

    if (schemaType === "Article") {
      schema["@type"] = "Article";
      if (articleTitle) schema.headline = articleTitle;
      if (articleImage) schema.image = [articleImage];
      if (articleDatePub) schema.datePublished = articleDatePub;
      if (articleAuthor) {
        schema.author = {
          "@type": "Person",
          "name": articleAuthor
        };
      }
      if (articlePublisher) {
        schema.publisher = {
          "@type": "Organization",
          "name": articlePublisher,
          "logo": {
            "@type": "ImageObject",
            "url": articlePublisherLogo
          }
        };
      }
    } else if (schemaType === "Organization") {
      schema["@type"] = "Organization";
      if (orgName) schema.name = orgName;
      if (orgUrl) schema.url = orgUrl;
      if (orgLogo) schema.logo = orgLogo;
      if (orgPhone) {
        schema.contactPoint = [{
          "@type": "ContactPoint",
          "telephone": orgPhone,
          "contactType": orgContactType
        }];
      }
    } else if (schemaType === "FAQPage") {
      schema["@type"] = "FAQPage";
      const validFaqs = faqs.filter(f => f.question.trim() !== "" && f.answer.trim() !== "");
      if (validFaqs.length > 0) {
        schema.mainEntity = validFaqs.map(f => ({
          "@type": "Question",
          "name": f.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": f.answer
          }
        }));
      } else {
        delete schema.mainEntity; // Prevent empty array if nothing valid
      }
    }

    // Only stringify if there's actual data beyond the basic type definitions
    if (Object.keys(schema).length > 2 || (schemaType === "FAQPage" && schema.mainEntity)) {
      setGeneratedJson(`<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n</script>`);
    } else {
      setGeneratedJson("");
    }
  }, [schemaType, articleTitle, articleImage, articleAuthor, articlePublisher, articlePublisherLogo, articleDatePub, orgName, orgUrl, orgLogo, orgContactType, orgPhone, faqs]);

  const copyToClipboard = () => {
    if (!generatedJson) return;
    navigator.clipboard.writeText(generatedJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const addFaq = () => {
    setFaqs([...faqs, { question: "", answer: "" }]);
  };

  const updateFaq = (index: number, field: "question" | "answer", value: string) => {
    const newFaqs = [...faqs];
    newFaqs[index][field] = value;
    setFaqs(newFaqs);
  };

  const removeFaq = (index: number) => {
    if (faqs.length <= 1) return;
    setFaqs(faqs.filter((_, i) => i !== index));
  };

  return (
    <ToolLayout
      title="Schema Markup Generator"
      description="Create JSON-LD schema markup for your website to get rich snippets in Google search results. Boost your SEO instantly."
      slug="schema-markup-generator"
      howToUse={[
        "Select the type of Schema you want to generate (Article, Organization, or FAQ).",
        "Fill in the required information in the form fields.",
        "Your JSON-LD script is generated automatically as you type.",
        "Copy the code snippet and paste it into the <head> or <body> of your webpage."
      ]}
      features={[
        "Supports the most popular schema types for rich snippets",
        "Generates clean, Google-compliant JSON-LD format",
        "Live code preview",
        "100% free and client-side (secure)"
      ]}
      faqs={[
        {
          question: "What is Schema Markup?",
          answer: "Schema markup (structured data) is code that you put on your website to help search engines return more informative results for users, often displayed as 'rich snippets'."
        },
        {
          question: "Why should I use JSON-LD?",
          answer: "JSON-LD is the recommended format by Google for implementing structured data. It is easier to add to your site compared to Microdata or RDFa because it's a block of script rather than scattered HTML attributes."
        },
        {
          question: "Where do I put the generated code?",
          answer: "You should place the generated <script> block into the <head> section of your HTML, although Google can still read it if placed in the <body>."
        }
      ]}
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">Select Schema Type</label>
            <div className="grid grid-cols-3 gap-2">
              {["Article", "Organization", "FAQPage"].map((type) => (
                <button
                  key={type}
                  onClick={() => setSchemaType(type as SchemaType)}
                  className={`p-3 text-center rounded-xl border transition-colors text-sm font-medium ${
                    schemaType === type 
                      ? "border-primary bg-primary/10 text-primary ring-1 ring-primary" 
                      : "border-border text-muted-foreground hover:border-foreground bg-surface"
                  }`}
                >
                  {type === "FAQPage" ? "FAQ" : type}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-6 shadow-sm space-y-4">
            
            {schemaType === "Article" && (
              <>
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Headline / Title</label>
                  <input
                    type="text"
                    value={articleTitle}
                    onChange={(e) => setArticleTitle(e.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Article Headline"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Image URL</label>
                  <input
                    type="url"
                    value={articleImage}
                    onChange={(e) => setArticleImage(e.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Author Name</label>
                    <input
                      type="text"
                      value={articleAuthor}
                      onChange={(e) => setArticleAuthor(e.target.value)}
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                      placeholder="Jane Doe"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Date Published</label>
                    <input
                      type="date"
                      value={articleDatePub}
                      onChange={(e) => setArticleDatePub(e.target.value)}
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Publisher Name</label>
                  <input
                    type="text"
                    value={articlePublisher}
                    onChange={(e) => setArticlePublisher(e.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="My News Company"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Publisher Logo URL</label>
                  <input
                    type="url"
                    value={articlePublisherLogo}
                    onChange={(e) => setArticlePublisherLogo(e.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="https://example.com/logo.jpg"
                  />
                </div>
              </>
            )}

            {schemaType === "Organization" && (
              <>
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Organization Name</label>
                  <input
                    type="text"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Acme Corp"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Website URL</label>
                  <input
                    type="url"
                    value={orgUrl}
                    onChange={(e) => setOrgUrl(e.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="https://example.com"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Logo URL</label>
                  <input
                    type="url"
                    value={orgLogo}
                    onChange={(e) => setOrgLogo(e.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="https://example.com/logo.png"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Phone Number</label>
                    <input
                      type="tel"
                      value={orgPhone}
                      onChange={(e) => setOrgPhone(e.target.value)}
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                      placeholder="+1-800-555-1212"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Contact Type</label>
                    <select
                      value={orgContactType}
                      onChange={(e) => setOrgContactType(e.target.value)}
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="Customer Service">Customer Service</option>
                      <option value="Technical Support">Technical Support</option>
                      <option value="Billing Support">Billing Support</option>
                      <option value="Sales">Sales</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {schemaType === "FAQPage" && (
              <div className="space-y-6">
                {faqs.map((faq, index) => (
                  <div key={index} className="relative p-4 rounded-xl border border-border bg-background shadow-sm">
                    {faqs.length > 1 && (
                      <button
                        onClick={() => removeFaq(index)}
                        className="absolute -right-2 -top-2 bg-destructive text-white rounded-full p-1 shadow-sm hover:bg-destructive/90 transition-colors"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                    <div className="space-y-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-foreground uppercase tracking-wider">Question {index + 1}</label>
                        <input
                          type="text"
                          value={faq.question}
                          onChange={(e) => updateFaq(index, "question", e.target.value)}
                          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                          placeholder="What is your return policy?"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-foreground uppercase tracking-wider">Answer</label>
                        <textarea
                          value={faq.answer}
                          onChange={(e) => updateFaq(index, "answer", e.target.value)}
                          className="w-full h-24 rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                          placeholder="You can return any item within 30 days of purchase..."
                        />
                      </div>
                    </div>
                  </div>
                ))}
                
                <button
                  onClick={addFaq}
                  className="w-full py-3 rounded-xl border-2 border-dashed border-primary/50 text-primary font-medium hover:bg-primary/5 hover:border-primary transition-colors flex items-center justify-center gap-2"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Add Another Question
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="sticky top-6 rounded-xl border border-border bg-surface p-6 shadow-sm flex flex-col h-[600px]">
            <div className="flex items-center justify-between mb-4 border-b border-border pb-2">
              <h3 className="font-semibold text-foreground">Generated JSON-LD</h3>
              <button
                onClick={copyToClipboard}
                disabled={!generatedJson}
                className="text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {copied ? "Copied!" : "Copy Code"}
              </button>
            </div>
            
            <div className={`flex-1 p-4 rounded-xl border ${generatedJson ? 'border-primary/30 bg-primary/5' : 'border-border/50 bg-muted/30'} overflow-auto`}>
              {generatedJson ? (
                <pre className="text-xs font-mono text-foreground">
                  {generatedJson}
                </pre>
              ) : (
                <div className="h-full flex items-center justify-center text-sm text-muted-foreground italic text-center p-4">
                  Fill out the form on the left to generate your schema markup script.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
