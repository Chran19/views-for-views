"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function UuidGeneratorPage() {
  const [uuids, setUuids] = useState<string[]>([crypto.randomUUID()]);
  const [count, setCount] = useState(1);
  const [copied, setCopied] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [uppercase, setUppercase] = useState(false);
  const [braces, setBraces] = useState(false);
  const [hyphens, setHyphens] = useState(true);

  const formatUuid = (uuid: string) => {
    let result = uuid;
    if (!hyphens) result = result.replace(/-/g, "");
    if (uppercase) result = result.toUpperCase();
    if (braces) result = `{${result}}`;
    return result;
  };

  const generate = () => {
    const newUuids = Array.from({ length: count }, () => crypto.randomUUID());
    setUuids(newUuids);
  };

  const displayUuids = uuids.map(formatUuid);

  const copyOne = async (uuid: string, index: number) => {
    await navigator.clipboard.writeText(uuid);
    setCopied(index);
    setTimeout(() => setCopied(null), 2000);
  };

  const copyAll = async () => {
    await navigator.clipboard.writeText(displayUuids.join("\n"));
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  return (
    <ToolLayout
      title="UUID Generator"
      description="Generate random UUID v4 identifiers instantly. Bulk generate up to 100 UUIDs and copy them with one click."
      slug="uuid-generator"
      howToUse={[
        "To generate a single UUID, simply click the 'Generate' button.",
        "If you need multiple IDs for database seeding, enter a number (up to 100) in the 'Count' field before clicking Generate.",
        "Toggle 'Uppercase' to format the output with capital letters (e.g., A-F instead of a-f).",
        "Toggle 'Include Braces' to wrap your UUIDs in curly brackets like {xxxxxxxx-xxxx-xxxx...}.",
        "Uncheck 'Include Hyphens' to generate a raw 32-character hexadecimal string.",
        "Click on any individual generated UUID in the list to instantly copy it to your clipboard.",
        "Click 'Copy All' to copy the entire batch of generated UUIDs separated by newlines.",
      ]}
      features={[
        "Generates standard, RFC 4122 compliant UUID Version 4 (Random) identifiers",
        "Bulk generation support — create up to 100 UUIDs instantly",
        "Cryptographically secure generation using the browser's Web Crypto API",
        "Toggle uppercase or lowercase hexadecimal characters",
        "Option to include or remove standard hyphens (dashes)",
        "Option to wrap UUIDs in curly braces for specific programming languages",
        "One-click copy for individual IDs or bulk copy for the entire list",
        "100% Client-Side — no backend servers, ensuring your IDs are completely private",
      ]}
      faqs={[
        {
          question: "What is a UUID?",
          answer:
            "A UUID (Universally Unique Identifier) is a 128-bit number used to uniquely identify objects or entities on the internet or in databases. A standard UUID is a 36-character string of letters and numbers separated by hyphens (e.g., 123e4567-e89b-12d3-a456-426614174000).",
        },
        {
          question: "What is the difference between a UUID and a GUID?",
          answer:
            "Practically, they are exactly the same thing. GUID (Globally Unique Identifier) is simply the term developed and used by Microsoft, while UUID is the standard term used by the rest of the software engineering world (RFC 4122).",
        },
        {
          question: "Are UUIDs truly unique and safe from collisions?",
          answer:
            "Yes! UUID version 4 uses cryptographically secure random numbers. The probability of generating a duplicate UUID is astronomically low. To put it in perspective, you would need to generate 1 billion UUIDs every second for 85 years to have a 50% chance of a single collision.",
        },
        {
          question: "Why use a UUID instead of an auto-incrementing integer?",
          answer:
            "Auto-incrementing integers (like 1, 2, 3) require a central database to keep track of the last number used. UUIDs can be generated independently on any computer, anywhere in the world, without checking a central database, making them perfect for distributed systems, microservices, and offline apps.",
        },
        {
          question: "Can I generate multiple UUIDs at once?",
          answer:
            "Yes, our bulk UUID generator allows you to create up to 100 unique identifiers simultaneously. This is highly useful for developers mocking API responses, seeding databases, or generating test data.",
        },
        {
          question: "Are UUIDs secure enough to use as passwords or tokens?",
          answer:
            "No. UUIDs are identifiers, not secrets. While they are very hard to guess, they were not designed for security. For session tokens, API keys, or passwords, you should use our dedicated Password Generator or specific cryptographic token generators.",
        },
      ]}
    >
      {/* Controls */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label
            htmlFor="uuid-count"
            className="text-sm font-medium text-muted-foreground"
          >
            Count:
          </label>
          <input
            id="uuid-count"
            type="number"
            value={count}
            onChange={(e) =>
              setCount(
                Math.min(100, Math.max(1, parseInt(e.target.value) || 1))
              )
            }
            className="w-20 rounded-lg border border-input-border bg-input px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
            min={1}
            max={100}
          />
        </div>
        <button
          onClick={generate}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          id="generate-uuid"
        >
          Generate
        </button>
        <button
          onClick={copyAll}
          className="rounded-lg bg-muted px-4 py-2 text-sm font-medium text-foreground hover:bg-border"
          id="copy-all-uuids"
        >
          {copiedAll ? "Copied All!" : "Copy All"}
        </button>
      </div>

      {/* Formatting Toggles */}
      <div className="mb-6 flex flex-wrap gap-4">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={uppercase}
            onChange={(e) => setUppercase(e.target.checked)}
            className="accent-primary"
          />
          Uppercase
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={braces}
            onChange={(e) => setBraces(e.target.checked)}
            className="accent-primary"
          />
          Include Braces {"{ }"}
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={hyphens}
            onChange={(e) => setHyphens(e.target.checked)}
            className="accent-primary"
          />
          Include Hyphens
        </label>
      </div>

      {/* UUID List */}
      <div className="max-h-[400px] overflow-y-auto rounded-xl border border-border bg-surface">
        {displayUuids.map((uuid, i) => (
          <div
            key={i}
            className="flex items-center justify-between border-b border-border px-4 py-3 last:border-0 hover:bg-surface-hover"
          >
            <code className="font-mono text-sm text-foreground">{uuid}</code>
            <button
              onClick={() => copyOne(uuid, i)}
              className="ml-3 shrink-0 rounded-lg bg-muted px-3 py-1 text-xs font-medium text-muted-foreground hover:bg-border hover:text-foreground"
            >
              {copied === i ? "Copied!" : "Copy"}
            </button>
          </div>
        ))}
      </div>
    </ToolLayout>
  );
}
