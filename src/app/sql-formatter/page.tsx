"use client";

import React, { useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import { format } from "sql-formatter";

export default function SqlFormatterTool() {
  const [sqlInput, setSqlInput] = useState("SELECT id, name, email FROM users WHERE age > 18 ORDER BY name ASC LIMIT 10;");
  const [sqlOutput, setSqlOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Formatting options
  const [language, setLanguage] = useState<"sql" | "postgresql" | "mysql" | "mariadb" | "sqlite">("sql");
  const [keywordCase, setKeywordCase] = useState<"upper" | "lower" | "preserve">("upper");
  const [useSpaces, setUseSpaces] = useState(true);

  const formatSql = () => {
    if (!sqlInput.trim()) {
      setSqlOutput("");
      setError(null);
      return;
    }

    try {
      const formatted = format(sqlInput, {
        language: language,
        keywordCase: keywordCase,
        useTabs: !useSpaces,
        tabWidth: 2,
        linesBetweenQueries: 2,
      });
      
      setSqlOutput(formatted);
      setError(null);
    } catch (err: any) {
      setSqlOutput("");
      setError(`Formatting Error: ${err.message || "Invalid SQL syntax."}`);
    }
  };

  // Convert on initial load and when options change
  React.useEffect(() => {
    formatSql();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, keywordCase, useSpaces]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setSqlInput(e.target.value);
    setError(null); // Clear error on edit
  };

  const copyToClipboard = () => {
    if (!sqlOutput) return;
    navigator.clipboard.writeText(sqlOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearAll = () => {
    setSqlInput("");
    setSqlOutput("");
    setError(null);
  };

  const loadComplexExample = () => {
    setSqlInput("select u.id,u.name,o.order_date,sum(i.price*i.qty) as total from users u join orders o on u.id=o.user_id join items i on o.id=i.order_id where u.status='active' and o.order_date>=date_sub(now(),interval 30 day) group by u.id,u.name,o.order_date having total>1000 order by total desc limit 50;");
    setTimeout(formatSql, 10);
  };

  return (
    <ToolLayout
      title="SQL Formatter & Beautifier"
      description="Format, indent, and beautify messy SQL queries instantly. Supports standard SQL, PostgreSQL, MySQL, and SQLite. Runs completely securely in your browser."
      slug="sql-formatter"
      howToUse={[
        "Paste your unformatted, minified, or messy SQL query into the left text area.",
        "Select your specific database dialect (MySQL, PostgreSQL, etc.).",
        "Choose your preferred keyword casing (UPPERCASE or lowercase).",
        "Click 'Format SQL' to beautify the script.",
        "Copy the formatted output to your clipboard."
      ]}
      features={[
        "Supports multiple SQL dialects (PostgreSQL, MySQL, MariaDB, SQLite)",
        "Configurable keyword casing (UPPER, lower, preserve)",
        "Instant, secure client-side formatting",
        "Syntax error catching"
      ]}
      faqs={[
        {
          question: "Is my SQL query sent to a server?",
          answer: "No. All formatting logic is executed directly inside your web browser using JavaScript. No database structures or private queries are ever transmitted over the network."
        },
        {
          question: "Why should I format SQL?",
          answer: "Properly formatted SQL is exponentially easier to read, review, and debug. When dealing with complex JOINs, aggregations, and subqueries, good indentation prevents critical logic errors."
        }
      ]}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        
        <div className="flex flex-wrap items-center justify-between gap-4 bg-surface p-4 rounded-2xl border border-border shadow-sm">
          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={formatSql}
              className="rounded-xl bg-primary px-6 py-2.5 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20"
            >
              Format SQL
            </button>
            <button
              onClick={clearAll}
              className="rounded-xl bg-muted/50 text-muted-foreground px-6 py-2.5 font-medium hover:bg-muted hover:text-foreground transition-colors"
            >
              Clear
            </button>
            
            <div className="h-6 w-px bg-border mx-2 hidden md:block"></div>
            
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as any)}
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="sql">Standard SQL</option>
              <option value="postgresql">PostgreSQL</option>
              <option value="mysql">MySQL</option>
              <option value="mariadb">MariaDB</option>
              <option value="sqlite">SQLite</option>
            </select>

            <select
              value={keywordCase}
              onChange={(e) => setKeywordCase(e.target.value as any)}
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="upper">UPPERCASE</option>
              <option value="lower">lowercase</option>
              <option value="preserve">Preserve</option>
            </select>
          </div>

          <button
            onClick={loadComplexExample}
            className="text-sm font-medium text-primary hover:underline"
          >
            Load Complex Query
          </button>
        </div>

        {error && (
          <div className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive border border-destructive/20 flex items-start gap-3">
            <svg className="h-5 w-5 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-mono text-xs">{error}</span>
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Input */}
          <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm flex flex-col h-[600px]">
            <div className="bg-muted/50 px-4 py-3 border-b border-border flex items-center justify-between">
              <h3 className="font-semibold text-foreground text-sm uppercase tracking-wider">Unformatted SQL</h3>
            </div>
            <textarea
              value={sqlInput}
              onChange={handleInputChange}
              placeholder="Paste your messy SQL query here..."
              className="flex-1 w-full bg-background p-4 text-sm font-mono text-foreground focus:outline-none resize-none leading-relaxed"
              spellCheck="false"
            />
          </div>

          {/* Output */}
          <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm flex flex-col h-[600px]">
            <div className="bg-muted/50 px-4 py-3 border-b border-border flex items-center justify-between">
              <h3 className="font-semibold text-foreground text-sm uppercase tracking-wider">Formatted Output</h3>
              <button
                onClick={copyToClipboard}
                disabled={!sqlOutput}
                className="text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {copied ? "Copied!" : "Copy SQL"}
              </button>
            </div>
            <textarea
              readOnly
              value={sqlOutput}
              placeholder="Beautified SQL will appear here..."
              className="flex-1 w-full bg-background/50 p-4 text-sm font-mono text-foreground focus:outline-none resize-none leading-relaxed"
              spellCheck="false"
            />
          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
