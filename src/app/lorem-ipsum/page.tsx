"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

const LOREM_WORDS = [
  "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit",
  "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore",
  "magna", "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud", "exercitation",
  "ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo", "consequat", "duis",
  "aute", "irure", "in", "reprehenderit", "voluptate", "velit", "esse", "cillum",
  "fugiat", "nulla", "pariatur", "excepteur", "sint", "occaecat", "cupidatat", "non",
  "proident", "sunt", "culpa", "qui", "officia", "deserunt", "mollit", "anim", "id", "est", "laborum"
];

export default function LoremIpsumPage() {
  const [count, setCount] = useState(3);
  const [type, setType] = useState<"paragraphs" | "words" | "sentences">("paragraphs");
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [wrapHtml, setWrapHtml] = useState(false);
  const [copied, setCopied] = useState(false);

  const generateSentence = (wordCount: number, isFirst: boolean) => {
    let sentence = "";
    if (isFirst && startWithLorem) {
      sentence = "Lorem ipsum dolor sit amet, consectetur adipiscing elit";
      const remaining = wordCount - 8;
      if (remaining > 0) {
        for (let i = 0; i < remaining; i++) {
          const randWord = LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)];
          sentence += " " + randWord;
        }
      }
    } else {
      for (let i = 0; i < wordCount; i++) {
        const randWord = LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)];
        sentence += (i === 0 ? randWord.charAt(0).toUpperCase() + randWord.slice(1) : " " + randWord);
      }
    }
    return sentence + ".";
  };

  const generateParagraph = (isFirst: boolean) => {
    const numSentences = Math.floor(Math.random() * 4) + 4; // 4 to 7 sentences
    let paragraph = "";
    for (let i = 0; i < numSentences; i++) {
      const numWords = Math.floor(Math.random() * 8) + 8; // 8 to 15 words per sentence
      paragraph += generateSentence(numWords, isFirst && i === 0) + " ";
    }
    return paragraph.trim();
  };

  const generateLorem = () => {
    let result = "";

    if (type === "paragraphs") {
      const paras = [];
      for (let i = 0; i < count; i++) {
        const p = generateParagraph(i === 0);
        paras.push(wrapHtml ? `<p>${p}</p>` : p);
      }
      result = paras.join("\n\n");
    } else if (type === "sentences") {
      let sentences = "";
      for (let i = 0; i < count; i++) {
        const numWords = Math.floor(Math.random() * 8) + 8;
        sentences += generateSentence(numWords, i === 0) + " ";
      }
      result = wrapHtml ? `<p>${sentences.trim()}</p>` : sentences.trim();
    } else if (type === "words") {
      let words = "";
      if (startWithLorem && count >= 5) {
        words = "Lorem ipsum dolor sit amet";
        for (let i = 5; i < count; i++) {
          words += " " + LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)];
        }
      } else {
        for (let i = 0; i < count; i++) {
          const w = LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)];
          words += (i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : " " + w);
        }
      }
      words += ".";
      result = wrapHtml ? `<p>${words}</p>` : words;
    }

    return result;
  };

  const text = generateLorem();

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="Lorem Ipsum Generator"
      description="Generate standard dummy text for your designs. Choose between paragraphs, words, or sentences, with HTML wrapping support."
      slug="lorem-ipsum"
      howToUse={[
        "Use the number input to specify how much placeholder text you need.",
        "Select your preferred generation type from the dropdown: Paragraphs, Sentences, or exact Words.",
        "Check the 'Start with Lorem ipsum' box if you want the classic opening line.",
        "Check 'Wrap in HTML <p> tags' if you are pasting this directly into a website's code or CMS.",
        "The text automatically generates in real-time. Review it in the large output box.",
        "Click the 'Copy to Clipboard' button to instantly copy the text for your mockups.",
      ]}
      features={[
        "Generate natural-looking paragraphs, sentences, or precise word counts",
        "Optionally begin with the universally recognized 'Lorem ipsum dolor sit amet'",
        "One-click HTML <p> tag wrapping for fast web development workflows",
        "Algorithmically generated from a dictionary of 50+ classical Latin words",
        "Perfect distribution of letters and sentence lengths to mimic real English",
        "Lightning fast generation with instant copy-to-clipboard functionality",
        "Works 100% offline - generate placeholder text even without internet",
      ]}
      faqs={[
        {
          question: "What is Lorem Ipsum placeholder text?",
          answer:
            "Lorem Ipsum is 'dummy' text used by the design and typesetting industry. It looks like standard readable text but has no real meaning, which keeps clients and reviewers focused on the visual design, fonts, and layout rather than the actual content.",
        },
        {
          question: "Where does Lorem Ipsum come from?",
          answer:
            "Contrary to popular belief, Lorem Ipsum is not simply random gibberish. It has roots in a piece of classical Latin literature from 45 BC, making it over 2000 years old. It specifically comes from sections of Cicero's philosophical work 'de Finibus Bonorum et Malorum'.",
        },
        {
          question: "Why do designers use Lorem Ipsum instead of real English?",
          answer:
            "If you use 'Content goes here' repeated over and over, it creates an unnatural block of text. Lorem Ipsum has a normal, natural distribution of letters and word lengths (long and short words mixed together), making it look exactly like a real English paragraph.",
        },
        {
          question: "Is it bad for SEO to leave Lorem Ipsum on my website?",
          answer:
            "Yes! While great for the design phase, you must remove all placeholder text before launching your website. Google will index the Latin text, which can lead to 'thin content' penalties and confuse your users. Always replace it with final, keyword-optimized content.",
        },
        {
          question: "Is this generated text completely random?",
          answer:
            "It uses a randomized algorithm to select from a pool of authentic Latin-derived words. This ensures that every paragraph looks unique, preventing repeating chunks of text while maintaining the visual flow of actual paragraphs.",
        },
        {
          question: "Can I use Lorem Ipsum for commercial design projects?",
          answer:
            "Absolutely. Standard Lorem Ipsum text is in the public domain and is universally accepted as the standard for commercial wireframing, UI mockups, and typographic demonstrations.",
        },
      ]}
    >
      <div className="flex flex-col gap-6 md:flex-row">
        {/* Controls */}
        <div className="w-full md:w-64 shrink-0 space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-muted-foreground">
              Generate
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={1}
                max={100}
                value={count}
                onChange={(e) => setCount(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-20 rounded-xl border border-input-border bg-input px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
              />
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="flex-1 rounded-xl border border-input-border bg-input px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
              >
                <option value="paragraphs">Paragraphs</option>
                <option value="sentences">Sentences</option>
                <option value="words">Words</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={startWithLorem}
                onChange={(e) => setStartWithLorem(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              <span className="text-sm text-foreground">Start with "Lorem ipsum..."</span>
            </label>
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={wrapHtml}
                onChange={(e) => setWrapHtml(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              <span className="text-sm text-foreground">Wrap in HTML &lt;p&gt; tags</span>
            </label>
          </div>

          <button
            onClick={handleCopy}
            className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          >
            {copied ? "Copied!" : "Copy to Clipboard"}
          </button>
        </div>

        {/* Output */}
        <div className="flex-1">
          <div className="relative">
            <textarea
              readOnly
              value={text}
              className="min-h-[300px] w-full resize-y rounded-xl border border-input-border bg-input p-4 font-mono text-sm leading-relaxed text-foreground focus:outline-none"
            />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
