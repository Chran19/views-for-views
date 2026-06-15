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
        "Click 'Generate' to create a new UUID.",
        "Adjust the count to generate multiple UUIDs at once.",
        "Click on any UUID to copy it to your clipboard.",
        "Use 'Copy All' to copy all generated UUIDs.",
      ]}
      features={[
        "UUID v4 generation (RFC 4122)",
        "Bulk generate up to 100 UUIDs",
        "One-click copy individual UUIDs",
        "Copy all UUIDs at once",
        "Cryptographically secure",
        "Works completely offline",
        "No UUIDs stored anywhere",
        "Instant generation",
      ]}
      faqs={[
        {
          question: "What is a UUID?",
          answer:
            "A UUID (Universally Unique Identifier) is a 128-bit identifier that is unique across all devices and time. UUID v4 uses random numbers, making collisions virtually impossible.",
        },
        {
          question: "Are these UUIDs truly unique?",
          answer:
            "Yes! UUID v4 uses cryptographic random numbers. The probability of generating duplicate UUIDs is astronomically low — about 1 in 5.3 × 10^36.",
        },
        {
          question: "What format are the UUIDs in?",
          answer:
            "The UUIDs follow the standard format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx, where '4' indicates version 4 and 'y' is one of 8, 9, a, or b.",
        },
        {
          question: "When should I use UUIDs?",
          answer:
            "UUIDs are commonly used as database primary keys, API identifiers, session tokens, and anywhere you need a unique identifier without a central authority.",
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
