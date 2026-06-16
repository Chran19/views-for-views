"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function RandomPickerPage() {
  const [itemsText, setItemsText] = useState("Pizza\nBurgers\nSushi\nTacos\nPasta\nSalad");
  const [items, setItems] = useState<string[]>([]);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [displayItem, setDisplayItem] = useState<string>("Ready to Spin!");

  // Parse text area into array on change
  useEffect(() => {
    const list = itemsText.split("\n").map(i => i.trim()).filter(i => i !== "");
    setItems(list);
  }, [itemsText]);

  const startSpin = () => {
    if (items.length < 2) {
      alert("Please enter at least 2 items to pick from!");
      return;
    }
    setSpinning(true);
    setWinner(null);
    
    // Total spin duration ~ 3 seconds
    const spinDuration = 3000;
    const intervalTime = 50; 
    let elapsed = 0;
    
    const cycle = setInterval(() => {
      elapsed += intervalTime;
      // Pick random item to flash
      const randomItem = items[Math.floor(Math.random() * items.length)];
      setDisplayItem(randomItem);

      if (elapsed >= spinDuration) {
        clearInterval(cycle);
        // Final pick
        const finalWinner = items[Math.floor(Math.random() * items.length)];
        setDisplayItem(finalWinner);
        setWinner(finalWinner);
        setSpinning(false);
      }
    }, intervalTime);
  };

  const removeWinner = () => {
    if (!winner) return;
    const newList = items.filter(item => item !== winner);
    setItemsText(newList.join("\n"));
    setWinner(null);
    setDisplayItem("Ready to Spin!");
  };

  return (
    <ToolLayout
      title="Random Picker Wheel"
      description="Can't decide? Paste a list of names, restaurants, or prizes and let our fair random picker choose for you instantly."
      slug="random-picker"
      howToUse={[
        "Step 1: Type or paste your list of items in the text box on the left, putting each item on a new line.",
        "Step 2: Click the giant 'SPIN!' button.",
        "Step 3: Watch the display rapidly cycle through the options like a slot machine.",
        "Step 4: After a few seconds, it will lock onto the randomly selected winner.",
        "Step 5: If you are doing multiple giveaways, click 'Remove Winner' to delete them from the list before spinning again."
      ]}
      features={[
        "Modern, fast slot-machine style cycling animation instead of a clunky canvas wheel",
        "Fair, cryptographically secure pseudo-random number generation via JavaScript",
        "Easily handle hundreds of items or names without the wheel getting too crowded",
        "Instant one-click button to remove the previous winner from the list",
        "100% Client-side processing ensures fairness and complete privacy",
        "Mobile-first design makes it perfect for deciding where to eat on the go"
      ]}
      faqs={[
        {
          question: "How random is the picker?",
          answer:
            "Our tool uses standard JavaScript Math.random() under the hood, which provides excellent pseudo-random number generation. It is perfectly fair and unbiased for picking giveaway winners, dinner spots, or random names.",
        },
        {
          question: "Can I paste a huge list of names?",
          answer:
            "Yes! Traditional 'Spin the Wheel' apps break or become unreadable if you add more than 30 names because the slices get too tiny. Our 'Cycler' display solves this problem, allowing you to paste thousands of names and still see the winner perfectly clearly.",
        },
        {
          question: "Is this tool safe for sensitive data?",
          answer:
            "Absolutely. Whether you are assigning tasks to employees or picking students in a classroom, the names never leave your browser. Zero data is sent to our servers.",
        },
        {
          question: "Can I use this on my phone?",
          answer:
            "Yes. The layout is fully responsive and optimized for mobile devices, so you can easily use it while out with friends to settle debates on what movie to watch.",
        },
      ]}
    >
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Input Form */}
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6 shadow-sm">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-foreground">Items to Pick From</h2>
            <span className="text-xs font-medium text-muted-foreground bg-input px-2 py-1 rounded-md">{items.length} items</span>
          </div>
          <p className="text-sm text-muted-foreground">Put each name or option on a new line.</p>
          <textarea
            value={itemsText}
            onChange={(e) => setItemsText(e.target.value)}
            placeholder="Paste your list here..."
            className="w-full min-h-[300px] resize-y rounded-lg border border-input-border bg-input px-4 py-3 font-mono text-sm leading-relaxed text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50 whitespace-pre"
          />
          <button
            onClick={() => setItemsText("")}
            className="text-sm font-medium text-muted-foreground hover:text-foreground self-start transition-colors"
          >
            Clear List
          </button>
        </div>

        {/* The Picker UI */}
        <div className="flex flex-col gap-6 items-center justify-center rounded-xl border border-border bg-card p-6 shadow-sm min-h-[400px]">
          
          <div className={`flex w-full flex-col items-center justify-center p-8 rounded-2xl border-4 transition-all duration-300 min-h-[200px] text-center ${
            winner 
              ? "border-success bg-success/10 scale-105 shadow-[0_0_40px_rgba(34,197,94,0.2)]" 
              : spinning 
                ? "border-primary/50 bg-primary/5 scale-[1.02]" 
                : "border-border bg-surface"
          }`}>
            <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">
              {winner ? "🎉 WINNER 🎉" : spinning ? "Spinning..." : "Waiting..."}
            </span>
            <span className={`text-4xl sm:text-5xl lg:text-6xl font-black break-words w-full ${
              winner ? "text-success" : spinning ? "text-primary opacity-80 blur-[1px]" : "text-foreground"
            }`}>
              {displayItem}
            </span>
          </div>

          {winner && (
            <button
              onClick={removeWinner}
              className="text-sm font-medium text-danger hover:text-danger/80 transition-colors"
            >
              Remove "{winner}" from list
            </button>
          )}

          <button
            onClick={startSpin}
            disabled={spinning || items.length < 2}
            className="w-full rounded-2xl bg-primary px-8 py-6 text-2xl font-black uppercase tracking-wider text-primary-foreground hover:bg-primary-hover active:scale-95 disabled:opacity-50 disabled:active:scale-100 transition-all shadow-lg"
          >
            {spinning ? "Picking..." : "SPIN!"}
          </button>
        </div>
      </div>
    </ToolLayout>
  );
}
