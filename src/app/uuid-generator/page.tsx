"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

type UuidVersion = "v4" | "v1" | "nil";

export default function UuidGeneratorPage() {
  const [activeTab, setActiveTab] = useState<"generate" | "validate">("generate");

  // Generator State
  const [uuids, setUuids] = useState<string[]>([]);
  const [count, setCount] = useState(1);
  const [version, setVersion] = useState<UuidVersion>("v4");
  const [uppercase, setUppercase] = useState(false);
  const [braces, setBraces] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [quotes, setQuotes] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  // Validator State
  const [validateInput, setValidateInput] = useState("");
  const [validationResult, setValidationResult] = useState<{ isValid: boolean; version?: string; variant?: string } | null>(null);

  // --- Generators ---
  
  // v4 uses native Web Crypto API
  const generateV4 = () => crypto.randomUUID();

  // v1 (Time-based mock). True v1 requires MAC address, we'll mock the node and clock seq.
  const generateV1 = () => {
    const now = new Date().getTime();
    // 12219292800000 is the number of ms from 1582-10-15 to 1970-01-01
    const uuidTime = (now + 12219292800000) * 10000;
    const timeHex = uuidTime.toString(16).padStart(16, "0");
    const timeLow = timeHex.slice(8, 16);
    const timeMid = timeHex.slice(4, 8);
    const timeHiAndVersion = "1" + timeHex.slice(1, 4); // v1
    
    // random clock sequence and node
    const clockSeqHiAndReserved = (Math.floor(Math.random() * 64) + 128).toString(16); // 10xx (variant 1)
    const clockSeqLow = Math.floor(Math.random() * 256).toString(16).padStart(2, "0");
    
    // 6 bytes for node (MAC address), generating random multicast MAC
    const node = Array.from({length: 6}, () => Math.floor(Math.random() * 256).toString(16).padStart(2, "0")).join("");

    return `${timeLow}-${timeMid}-${timeHiAndVersion}-${clockSeqHiAndReserved}${clockSeqLow}-${node}`;
  };

  const generateNil = () => "00000000-0000-0000-0000-000000000000";

  const generate = () => {
    let generatorFn = generateV4;
    if (version === "v1") generatorFn = generateV1;
    if (version === "nil") generatorFn = generateNil;

    const newUuids = Array.from({ length: count }, generatorFn);
    setUuids(newUuids);
  };

  // Initial Generation
  useEffect(() => {
    if (uuids.length === 0) generate();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatUuid = (uuid: string) => {
    let result = uuid;
    if (!hyphens) result = result.replace(/-/g, "");
    if (uppercase) result = result.toUpperCase();
    if (braces) result = `{${result}}`;
    if (quotes) result = `"${result}"`;
    return result;
  };

  const displayUuids = uuids.map(formatUuid);

  const copyOne = async (uuid: string, index: number) => {
    await navigator.clipboard.writeText(uuid);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const copyAll = async () => {
    await navigator.clipboard.writeText(displayUuids.join("\n"));
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const downloadFile = (format: "txt" | "csv") => {
     let content = displayUuids.join("\n");
     if (format === "csv") {
        content = "UUID\n" + displayUuids.map(u => u.includes(",") ? `"${u}"` : u).join("\n");
     }
     const blob = new Blob([content], { type: "text/plain" });
     const url = URL.createObjectURL(blob);
     const link = document.createElement("a");
     link.download = `uuids-${new Date().toISOString().slice(0,10)}.${format}`;
     link.href = url;
     link.click();
     setTimeout(() => URL.revokeObjectURL(url), 100);
  };

  // --- Validator ---
  const handleValidate = (input: string) => {
    setValidateInput(input);
    const trimmed = input.trim().replace(/[{}"']/g, ""); // clean up braces or quotes
    
    // Basic UUID Regex
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const nilRegex = /^[0]{8}-[0]{4}-[0]{4}-[0]{4}-[0]{12}$/;
    
    if (nilRegex.test(trimmed)) {
       setValidationResult({ isValid: true, version: "Nil (Empty)", variant: "N/A" });
       return;
    }

    if (!uuidRegex.test(trimmed)) {
       setValidationResult({ isValid: false });
       return;
    }

    // Extract version (13th char) and variant (17th char)
    const verChar = trimmed.charAt(14);
    const varChar = trimmed.charAt(19).toLowerCase();

    let verStr = "Unknown";
    if (verChar === "1") verStr = "Version 1 (Time-based)";
    else if (verChar === "2") verStr = "Version 2 (DCE Security)";
    else if (verChar === "3") verStr = "Version 3 (Name-based MD5)";
    else if (verChar === "4") verStr = "Version 4 (Random)";
    else if (verChar === "5") verStr = "Version 5 (Name-based SHA-1)";

    let variantStr = "Unknown";
    if (['8', '9', 'a', 'b'].includes(varChar)) variantStr = "Variant 1 (RFC 4122)";
    else if (['c', 'd'].includes(varChar)) variantStr = "Variant 2 (Microsoft COM)";
    else if (['0', '1', '2', '3', '4', '5', '6', '7'].includes(varChar)) variantStr = "Variant 0 (Apollo NCS)";

    setValidationResult({ isValid: true, version: verStr, variant: variantStr });
  };

  return (
    <ToolLayout
      title="Advanced UUID Generator & Validator"
      description="Generate standard UUIDs in bulk or validate existing ones. Supports v4 (Random), v1 (Time-based), and Nil formats with deep customization."
      slug="uuid-generator"
      howToUse={[
        "Use the tabs to switch between Generating new UUIDs or Validating an existing one.",
        "Under Generate: Select the Version (v4 is recommended for most uses).",
        "Enter a Count to generate up to 1,000 UUIDs at once for bulk testing.",
        "Toggle Formatting options like Uppercase, Hyphens, Braces, or Quotes to fit your programming environment.",
        "Click on any individual ID to copy it, or use the 'Copy All' and 'Download' buttons for bulk exports.",
        "Under Validate: Paste a UUID to check if it strictly complies with RFC 4122 standard and extract its version metadata.",
      ]}
      features={[
        "Multiple Versions: Generates standard v4 (Random), v1 (Time-based), and Nil UUIDs",
        "Bulk Generation: Create up to 1,000 UUIDs instantly",
        "Deep Formatting: Hyphens, Braces { }, Quotes \" \", and Uppercase toggling",
        "UUID Validator: Decodes UUID strings to verify RFC 4122 compliance, Version, and Variant",
        "Cryptographically secure generation using the browser's native Web Crypto API",
        "Export capabilities: Download batches as .TXT or .CSV files",
        "100% Client-Side — no backend servers, ensuring absolute privacy",
      ]}
      faqs={[
        {
          question: "Which UUID version should I use?",
          answer: "Version 4 (v4) is the industry standard for almost all applications today. It is completely random and highly secure against collisions. Version 1 uses a timestamp and MAC address, which can be useful for sorting but leaks hardware information.",
        },
        {
          question: "Are UUIDs truly unique?",
          answer: "Yes! A v4 UUID has 122 bits of randomness. The probability of generating a duplicate UUID is astronomically low. You would need to generate 1 billion UUIDs every second for 85 years just to have a 50% chance of a single collision.",
        },
        {
          question: "What is a Nil UUID?",
          answer: "A Nil UUID is a special case where all 128 bits are set to zero (00000000-0000-0000-0000-000000000000). It is often used in databases to represent an empty, unassigned, or null identifier.",
        },
        {
          question: "What does the Validator do?",
          answer: "The validator checks if a given string correctly matches the RFC 4122 UUID specification. If valid, it decodes the structure to tell you exactly which Version (e.g., v4 Random) and Variant (e.g., Microsoft COM) the UUID uses.",
        },
      ]}
    >
      
      {/* Tabs */}
      <div className="flex p-1 bg-muted rounded-xl mb-6 w-full max-w-sm">
        <button
          onClick={() => setActiveTab("generate")}
          className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${activeTab === "generate" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
        >
          Generator
        </button>
        <button
          onClick={() => setActiveTab("validate")}
          className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${activeTab === "validate" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
        >
          Validator
        </button>
      </div>

      {activeTab === "generate" && (
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          
          {/* Controls Column */}
          <div className="lg:col-span-4 flex flex-col gap-6">
             <div className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-5">
                <h3 className="text-sm font-bold text-foreground uppercase tracking-wider border-b border-border pb-2">Configuration</h3>
                
                <div>
                   <label className="mb-2 block text-sm font-medium text-foreground">UUID Version</label>
                   <select
                     value={version}
                     onChange={(e) => setVersion(e.target.value as UuidVersion)}
                     className="w-full rounded-lg border border-input-border bg-input px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                   >
                     <option value="v4">Version 4 (Random / Standard)</option>
                     <option value="v1">Version 1 (Time-based)</option>
                     <option value="nil">Nil (All Zeros)</option>
                   </select>
                </div>

                <div>
                   <label className="mb-2 block text-sm font-medium text-foreground">Bulk Count (1 - 1000)</label>
                   <input
                     type="number"
                     value={count}
                     onChange={(e) => setCount(Math.min(1000, Math.max(1, parseInt(e.target.value) || 1)))}
                     className="w-full rounded-lg border border-input-border bg-input px-3 py-2.5 text-sm font-bold text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                     min={1}
                     max={1000}
                   />
                </div>

                <div className="space-y-3 pt-2">
                   <label className="mb-1 block text-sm font-medium text-foreground">Formatting</label>
                   <div className="grid grid-cols-2 gap-3">
                      <label className={`flex cursor-pointer items-center justify-between rounded-lg border p-2.5 transition-colors ${hyphens ? "border-primary bg-primary/5" : "border-border bg-surface"}`}>
                        <span className="text-sm text-foreground">Hyphens</span>
                        <input type="checkbox" checked={hyphens} onChange={(e) => setHyphens(e.target.checked)} className="accent-primary w-4 h-4" />
                      </label>
                      <label className={`flex cursor-pointer items-center justify-between rounded-lg border p-2.5 transition-colors ${uppercase ? "border-primary bg-primary/5" : "border-border bg-surface"}`}>
                        <span className="text-sm text-foreground">Uppercase</span>
                        <input type="checkbox" checked={uppercase} onChange={(e) => setUppercase(e.target.checked)} className="accent-primary w-4 h-4" />
                      </label>
                      <label className={`flex cursor-pointer items-center justify-between rounded-lg border p-2.5 transition-colors ${braces ? "border-primary bg-primary/5" : "border-border bg-surface"}`}>
                        <span className="text-sm text-foreground">Braces {`{}`}</span>
                        <input type="checkbox" checked={braces} onChange={(e) => setBraces(e.target.checked)} className="accent-primary w-4 h-4" />
                      </label>
                      <label className={`flex cursor-pointer items-center justify-between rounded-lg border p-2.5 transition-colors ${quotes ? "border-primary bg-primary/5" : "border-border bg-surface"}`}>
                        <span className="text-sm text-foreground">Quotes {`""`}</span>
                        <input type="checkbox" checked={quotes} onChange={(e) => setQuotes(e.target.checked)} className="accent-primary w-4 h-4" />
                      </label>
                   </div>
                </div>

                <button
                   onClick={generate}
                   className="w-full rounded-xl bg-primary px-4 py-3.5 text-sm font-bold tracking-wide text-primary-foreground hover:bg-primary-hover shadow-sm mt-4"
                 >
                   Generate UUIDs
                 </button>
             </div>
          </div>

          {/* Output Column */}
          <div className="lg:col-span-8 flex flex-col gap-4">
             <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden flex flex-col h-full min-h-[500px]">
                
                {/* Toolbar */}
                <div className="flex justify-between items-center p-3 border-b border-border bg-surface">
                   <div className="text-sm font-bold text-foreground">Results <span className="text-muted-foreground font-normal ml-2">({uuids.length})</span></div>
                   <div className="flex gap-2">
                      <button
                        onClick={copyAll}
                        className="flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary/20 transition-colors"
                      >
                        {copiedAll ? "Copied All!" : "Copy All"}
                      </button>
                      <div className="flex bg-muted rounded-lg p-0.5">
                         <button onClick={() => downloadFile("txt")} className="px-3 py-1 text-xs font-semibold text-foreground hover:bg-card rounded-md transition-colors">.TXT</button>
                         <button onClick={() => downloadFile("csv")} className="px-3 py-1 text-xs font-semibold text-foreground hover:bg-card rounded-md transition-colors">.CSV</button>
                      </div>
                   </div>
                </div>

                {/* List */}
                <div className="flex-1 overflow-y-auto p-2 bg-input">
                   {displayUuids.map((uuid, i) => (
                     <div
                       key={i}
                       className="group flex items-center justify-between border-b border-border px-4 py-2.5 last:border-0 hover:bg-surface rounded-lg transition-colors cursor-pointer"
                       onClick={() => copyOne(uuid, i)}
                     >
                       <code className="font-mono text-[15px] tracking-wide text-foreground">{uuid}</code>
                       <span className={`text-xs font-bold transition-opacity ${copiedIndex === i ? "text-primary opacity-100" : "text-muted-foreground opacity-0 group-hover:opacity-100"}`}>
                          {copiedIndex === i ? "COPIED" : "COPY"}
                       </span>
                     </div>
                   ))}
                </div>

             </div>
          </div>
        </div>
      )}

      {activeTab === "validate" && (
        <div className="max-w-3xl mx-auto flex flex-col gap-6">
           <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
              <h3 className="text-lg font-bold text-foreground mb-4">Validate & Decode UUID</h3>
              <p className="text-sm text-muted-foreground mb-6">Paste a UUID string below to check its validity against the RFC 4122 standard and extract its metadata.</p>
              
              <input
                 type="text"
                 value={validateInput}
                 onChange={(e) => handleValidate(e.target.value)}
                 placeholder="e.g. 550e8400-e29b-41d4-a716-446655440000"
                 className="w-full rounded-xl border border-input-border bg-input px-4 py-4 font-mono text-lg text-center text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-inner"
              />

              {validateInput.trim() !== "" && validationResult && (
                 <div className="mt-8 pt-8 border-t border-border">
                    {validationResult.isValid ? (
                       <div>
                          <div className="flex items-center gap-3 mb-6 bg-success/10 border border-success/20 p-4 rounded-xl text-success">
                             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                             <div>
                                <strong className="block font-bold text-lg">Valid UUID</strong>
                                <span className="text-sm opacity-90">This string is a properly formatted RFC 4122 Identifier.</span>
                             </div>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-4">
                             <div className="bg-surface p-4 rounded-xl border border-border">
                                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 font-semibold">Format Version</div>
                                <div className="text-foreground font-medium">{validationResult.version}</div>
                             </div>
                             <div className="bg-surface p-4 rounded-xl border border-border">
                                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 font-semibold">Variant</div>
                                <div className="text-foreground font-medium">{validationResult.variant}</div>
                             </div>
                          </div>
                       </div>
                    ) : (
                       <div className="flex items-start gap-3 bg-danger/10 border border-danger/20 p-4 rounded-xl text-danger">
                          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                          <div>
                             <strong className="block font-bold text-lg">Invalid UUID</strong>
                             <span className="text-sm opacity-90">The provided string does not match the standard 36-character hexadecimal format required for UUIDs. Ensure all hyphens are correctly placed and no invalid characters exist.</span>
                          </div>
                       </div>
                    )}
                 </div>
              )}
           </div>
        </div>
      )}

    </ToolLayout>
  );
}
