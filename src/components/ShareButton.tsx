"use client";

import { useState } from "react";

export default function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      const url = window.location.href;
      if (navigator.share) {
        await navigator.share({
          title: title,
          text: `Check out this awesome tool: ${title} on Kaizer!`,
          url: url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      console.log("Error sharing:", err);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm text-center">
      <h3 className="mb-2 text-sm font-semibold text-foreground">
        Share this Tool
      </h3>
      <p className="text-xs text-muted-foreground mb-3">
        Find this tool useful? Share it with your friends!
      </p>
      <button 
        onClick={handleShare}
        className="w-full flex items-center justify-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary font-medium py-2 px-4 rounded-lg transition-colors text-sm"
      >
        {copied ? (
          <>
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
             Copied!
          </>
        ) : (
          <>
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/></svg>
             Share Link
          </>
        )}
      </button>
    </div>
  );
}
