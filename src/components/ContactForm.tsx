"use client";

import React, { useState } from "react";
import { Send, Check, Sparkles, Copy } from "lucide-react";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const requestTemplate = `Subject: Tool Request - [Tool Name]

Description of the tool:
- What does the tool do?
- Who is it for?
- Example inputs and outputs:`;

  const [copied, setCopied] = useState(false);

  const handleCopyTemplate = () => {
    navigator.clipboard.writeText(requestTemplate);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;
    setSubmitting(true);
    // Simulate submission
    setTimeout(() => {
      setSubmitting(false);
      setSuccess(true);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    }, 1200);
  };

  return (
    <div className="w-full">
      <div className="p-6 sm:p-8 rounded-[32px] border border-border bg-card/60 backdrop-blur-md shadow-sm space-y-6 w-full">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl sm:text-2xl font-black text-foreground">Send a Message</h2>
          <button
            onClick={handleCopyTemplate}
            type="button"
            className="hidden sm:flex items-center justify-center gap-1.5 py-2 px-3 text-[10px] uppercase tracking-widest font-bold rounded-lg border border-border bg-surface text-muted-foreground hover:text-foreground hover:bg-muted transition-all active:scale-95 cursor-pointer shadow-sm"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-500" />
                <span className="text-emerald-500">Copied Template</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy Tool Request Template</span>
              </>
            )}
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center space-y-4 bg-emerald-500/5 border border-emerald-500/20 rounded-3xl animate-in zoom-in-95 duration-200">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 shadow-inner">
              <Check className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-foreground">Message Sent Successfully!</h3>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm mx-auto">
              Thank you for reaching out. We will read your request and respond to you via email as soon as possible.
            </p>
            <button
              onClick={() => setSuccess(false)}
              className="px-6 py-3 mt-2 text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 border border-primary/20 rounded-xl hover:bg-primary/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Your Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex"
                  className="w-full rounded-2xl border border-border bg-surface px-5 py-3.5 text-sm font-semibold text-foreground focus:border-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/10 shadow-inner transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Your Email *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. alex@example.com"
                  className="w-full rounded-2xl border border-border bg-surface px-5 py-3.5 text-sm font-semibold text-foreground focus:border-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/10 shadow-inner transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Subject</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Feature Suggestion"
                className="w-full rounded-2xl border border-border bg-surface px-5 py-3.5 text-sm font-semibold text-foreground focus:border-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/10 shadow-inner transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Message *</label>
              </div>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message details here..."
                className="w-full rounded-2xl border border-border bg-surface px-5 py-4 text-sm font-semibold text-foreground focus:border-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/10 shadow-inner resize-y custom-scrollbar transition-all min-h-[120px]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-4 text-xs font-bold uppercase tracking-wider text-white bg-primary hover:bg-primary/90 border border-primary/20 rounded-2xl transition-all hover:scale-[1.02] active:scale-95 cursor-pointer disabled:opacity-50 disabled:hover:scale-100 shadow-md shadow-primary/20"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? "Sending..." : "Submit Message"}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
