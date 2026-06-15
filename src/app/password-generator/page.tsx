"use client";

import { useState, useRef, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function PasswordGeneratorPage() {
  const [length, setLength] = useState(16);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);
  const [bulkCount, setBulkCount] = useState(5);
  const [bulkPasswords, setBulkPasswords] = useState<string[]>([]);

  const generatePassword = (len: number = length): string => {
    let chars = "";
    if (uppercase) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (lowercase) chars += "abcdefghijklmnopqrstuvwxyz";
    if (numbers) chars += "0123456789";
    if (symbols) chars += "!@#$%^&*()_+-=[]{}|;:,.<>?";

    if (excludeAmbiguous) {
      chars = chars.replace(/[ilI1LoO0]/g, "");
    }

    if (chars === "") chars = "abcdefghijklmnopqrstuvwxyz";

    const array = new Uint32Array(len);
    crypto.getRandomValues(array);
    return Array.from(array, (n) => chars[n % chars.length]).join("");
  };

  const getStrength = (
    pwd: string
  ): { label: string; color: string; width: string } => {
    let score = 0;
    if (pwd.length >= 8) score++;
    if (pwd.length >= 12) score++;
    if (pwd.length >= 16) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[a-z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    if (score <= 2)
      return { label: "Weak", color: "bg-danger", width: "25%" };
    if (score <= 4)
      return { label: "Fair", color: "bg-warning", width: "50%" };
    if (score <= 5)
      return { label: "Strong", color: "bg-primary", width: "75%" };
    return { label: "Very Strong", color: "bg-success", width: "100%" };
  };

  useEffect(() => {
    setPassword(generatePassword());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [length, uppercase, lowercase, numbers, symbols, excludeAmbiguous]);

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleBulkGenerate = () => {
    const passwords = Array.from({ length: bulkCount }, () =>
      generatePassword()
    );
    setBulkPasswords(passwords);
  };

  const strength = getStrength(password);

  return (
    <ToolLayout
      title="Password Generator"
      description="Generate strong, secure passwords with customizable length and character options. Uses cryptographic randomness for maximum security."
      slug="password-generator"
      howToUse={[
        "Adjust the password length using the slider, ranging from 4 up to 128 characters.",
        "Toggle specific character types on or off: uppercase letters, lowercase letters, numbers, and symbols.",
        "Check 'Exclude Ambiguous' to remove characters that look similar (like 'l', '1', 'O', and '0').",
        "Click the circular '↻' button to instantly generate a new random password.",
        "Use the visual strength indicator to ensure your configuration is highly secure.",
        "Use the Bulk Generate feature at the bottom to create dozens of passwords instantly for team setups or massive resets.",
      ]}
      features={[
        "Cryptographically secure random generation using the Web Crypto API",
        "Highly customizable length ranging from 4 up to 128 characters",
        "Toggle character types: Uppercase, Lowercase, Numbers, and Special Symbols",
        "Visual password strength indicator based on complexity and entropy",
        "Option to exclude ambiguous characters (i, l, 1, L, o, 0, O) to prevent typing mistakes",
        "One-click copy to clipboard functionality",
        "Bulk password generation tool for IT admins generating up to 100 passwords at once",
        "Works completely offline - ensuring absolute privacy and security",
        "Zero-knowledge architecture: no passwords are ever stored, logged, or transmitted",
      ]}
      faqs={[
        {
          question: "How do password generators work?",
          answer:
            "Our password generator uses the browser's cryptographically secure algorithms (Web Crypto API) to generate random sequences of characters (letters, numbers, symbols) that are mathematically impossible to predict or crack via brute force.",
        },
        {
          question: "Are online password generators safe?",
          answer:
            "Yes, provided they generate passwords locally. Our tool generates your password entirely on your local device inside your browser. We do not use servers to generate the password, meaning nothing is ever transmitted over the internet or logged in a database.",
        },
        {
          question: "What makes a password strong?",
          answer:
            "A strong password is typically at least 16 characters long, completely unique to each account, and contains a complex mix of uppercase/lowercase letters, numbers, and special characters. It should not contain predictable patterns, birthdays, or dictionary words.",
        },
        {
          question: "Why should I use a password generator instead of making my own?",
          answer:
            "Human-generated passwords often follow predictable patterns (like replacing 'a' with '@' or appending '123' to a common word). Hackers use dictionaries and automated scripts that crack these patterns in seconds. A generated password has high entropy, making it immune to these attacks.",
        },
        {
          question: "Do I need a password manager if I use a generator?",
          answer:
            "Yes! Because cryptographically secure passwords look like 'Xy7$kP9!mQv2L@z', they are impossible to memorize. You should use a trusted password manager (like Bitwarden, 1Password, or your browser's built-in manager) to store and autofill them for you.",
        },
        {
          question: "What does 'Exclude Ambiguous' do?",
          answer:
            "Ambiguous characters are letters and numbers that look similar depending on the font, such as a lowercase 'l', a capital 'I', and the number '1', or the letter 'O' and the number '0'. Excluding them makes it much easier to manually type the password if needed.",
        },
      ]}
    >
      {/* Password Display */}
      <div className="mb-4 flex items-center gap-2 rounded-xl border border-border bg-surface p-4">
        <code className="flex-1 break-all font-mono text-lg text-foreground">
          {password}
        </code>
        <button
          onClick={() => handleCopy(password)}
          className="shrink-0 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          id="copy-password"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
        <button
          onClick={() => setPassword(generatePassword())}
          className="shrink-0 rounded-lg bg-muted px-4 py-2 text-sm font-medium text-foreground hover:bg-border"
          id="generate-password"
        >
          ↻
        </button>
      </div>

      {/* Strength Bar */}
      <div className="mb-6">
        <div className="mb-1 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Strength</span>
          <span className="font-medium text-foreground">{strength.label}</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={`h-full rounded-full transition-all duration-300 ${strength.color}`}
            style={{ width: strength.width }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="mb-6 space-y-4">
        {/* Length Slider */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="password-length"
              className="text-sm font-medium text-foreground"
            >
              Length
            </label>
            <input
              type="number"
              value={length}
              onChange={(e) =>
                setLength(
                  Math.min(128, Math.max(4, parseInt(e.target.value) || 4))
                )
              }
              className="w-16 rounded-lg border border-input-border bg-input px-2 py-1 text-center text-sm text-foreground focus:border-primary focus:outline-none"
              min={4}
              max={128}
            />
          </div>
          <input
            id="password-length"
            type="range"
            min={4}
            max={128}
            value={length}
            onChange={(e) => setLength(parseInt(e.target.value))}
            className="w-full accent-primary"
          />
        </div>

        {/* Character Toggles */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Uppercase (A-Z)", checked: uppercase, set: setUppercase },
            { label: "Lowercase (a-z)", checked: lowercase, set: setLowercase },
            { label: "Numbers (0-9)", checked: numbers, set: setNumbers },
            { label: "Symbols (!@#$)", checked: symbols, set: setSymbols },
            { label: "Exclude Ambiguous", checked: excludeAmbiguous, set: setExcludeAmbiguous },
          ].map((opt) => (
            <label
              key={opt.label}
              className={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm transition-colors ${
                opt.checked
                  ? "border-primary bg-primary/5 text-foreground"
                  : "border-border bg-surface text-muted-foreground"
              }`}
            >
              <input
                type="checkbox"
                checked={opt.checked}
                onChange={(e) => opt.set(e.target.checked)}
                className="accent-primary"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </div>

      {/* Bulk Generate */}
      <div className="rounded-xl border border-border bg-surface p-4">
        <h3 className="mb-3 text-sm font-semibold text-foreground">
          Bulk Generate
        </h3>
        <div className="flex items-center gap-3">
          <input
            type="number"
            value={bulkCount}
            onChange={(e) =>
              setBulkCount(
                Math.min(100, Math.max(1, parseInt(e.target.value) || 1))
              )
            }
            className="w-20 rounded-lg border border-input-border bg-input px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
            min={1}
            max={100}
            id="bulk-count"
          />
          <button
            onClick={handleBulkGenerate}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
            id="bulk-generate"
          >
            Generate {bulkCount} Passwords
          </button>
        </div>
        {bulkPasswords.length > 0 && (
          <div className="mt-3 max-h-[200px] overflow-y-auto rounded-lg border border-border bg-input p-3">
            {bulkPasswords.map((pwd, i) => (
              <div
                key={i}
                className="flex items-center justify-between border-b border-border py-1.5 last:border-0"
              >
                <code className="break-all font-mono text-sm text-foreground">
                  {pwd}
                </code>
                <button
                  onClick={() => handleCopy(pwd)}
                  className="ml-2 shrink-0 text-xs text-primary hover:text-primary-hover"
                >
                  Copy
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
