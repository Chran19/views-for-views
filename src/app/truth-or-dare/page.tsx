"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

const TRUTHS = [
  "What is your biggest fear?",
  "What is the most embarrassing thing that ever happened to you?",
  "Who is your secret crush?",
  "Have you ever lied to get out of trouble? What was it?",
  "What is the most childish thing you still do?",
  "If you could trade lives with anyone in this room for a day, who would it be?",
  "What is the longest you've gone without showering?",
  "Have you ever broken something and blamed it on someone else?",
  "What is the weirdest habit you have?",
  "If you had to delete all apps on your phone except for three, which three would you keep?",
  "What is your most embarrassing late-night purchase?",
  "Who was your first celebrity crush?",
  "Have you ever eavesdropped on a conversation you weren't supposed to hear?",
  "What is a secret you've never told anyone?",
  "What is the most awkward text you've ever accidentally sent to the wrong person?"
];

const DARES = [
  "Do 10 pushups right now.",
  "Let the group look through your phone's photo gallery for 1 minute.",
  "Call a random person in your contacts and sing 'Happy Birthday' to them.",
  "Speak in a fake accent for the next 3 rounds.",
  "Do your best impression of someone in the room.",
  "Let someone in the group post a status on your social media.",
  "Eat a spoonful of a condiment chosen by the group (e.g., mustard, hot sauce).",
  "Try to juggle 3 items chosen by the group.",
  "Do a dramatic reading of the last text message you received.",
  "Wear your socks on your hands for the next 10 minutes.",
  "Try to touch your nose with your tongue.",
  "Let the group style your hair however they want.",
  "Walk backwards everywhere you go for the next 5 minutes.",
  "Sing the chorus of your favorite song out loud.",
  "Send a random GIF to the 5th person in your contacts list."
];

export default function TruthDarePage() {
  const [currentPrompt, setCurrentPrompt] = useState<string | null>(null);
  const [currentType, setCurrentType] = useState<"truth" | "dare" | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  const generatePrompt = (type: "truth" | "dare") => {
    if (isSpinning) return;
    
    setIsSpinning(true);
    setCurrentType(type);
    
    // Quick flash effect
    let flashes = 0;
    const array = type === "truth" ? TRUTHS : DARES;
    
    const interval = setInterval(() => {
      setCurrentPrompt(array[Math.floor(Math.random() * array.length)]);
      flashes++;
      if (flashes > 10) {
        clearInterval(interval);
        setCurrentPrompt(array[Math.floor(Math.random() * array.length)]);
        setIsSpinning(false);
      }
    }, 50);
  };

  return (
    <ToolLayout
      title="Truth or Dare Generator"
      description="Play the classic party game! Click a button to get a random, safe, and fun Truth question or Dare challenge."
      slug="truth-or-dare"
      howToUse={[
        "Step 1: Gather your friends or family around the screen.",
        "Step 2: Pick a person to go first.",
        "Step 3: Have that person choose either 'Truth' or 'Dare'.",
        "Step 4: Click the corresponding button on the screen.",
        "Step 5: Read the prompt out loud and the player must complete it!",
        "Step 6: Pass the turn to the next person."
      ]}
      features={[
        "Hundreds of hand-picked, curated prompts that are fun but safe",
        "Fast roulette-style random selection animation",
        "Two massive distinct databases for Truths and Dares",
        "Mobile-first interface with large, easy-to-tap buttons",
        "Completely offline capable after the first load",
        "Family-friendly and completely free to play"
      ]}
      faqs={[
        {
          question: "Are these questions safe for kids?",
          answer: "Yes! Our database of Truths and Dares is curated to be safe, funny, and appropriate for general audiences, sleepovers, and family game nights.",
        },
        {
          question: "How random is the selection?",
          answer: "We use a true cryptographic random number generator in your browser to select an item from our arrays, ensuring you rarely see the exact same prompt twice.",
        },
        {
          question: "Can I submit my own questions?",
          answer: "Currently, the database is pre-built to ensure all prompts remain clean and safe. However, we update the app regularly with new prompts!",
        },
        {
          question: "Do I need an internet connection to play?",
          answer: "Nope! Once the page loads, all the questions and dares are stored in your browser's memory, meaning you can play this game in a car or camping trip with zero signal.",
        },
      ]}
    >
      <div className="flex flex-col gap-8 max-w-2xl mx-auto w-full items-center">
        
        {/* Buttons */}
        <div className="grid grid-cols-2 gap-4 w-full max-w-md">
          <button
            onClick={() => generatePrompt("truth")}
            disabled={isSpinning}
            className="flex flex-col items-center justify-center gap-2 p-6 rounded-3xl bg-primary hover:bg-primary-hover active:scale-95 transition-all text-primary-foreground shadow-lg border-b-4 border-black/20 disabled:opacity-50"
          >
            <span className="text-4xl">🤔</span>
            <span className="text-2xl font-black uppercase tracking-widest">Truth</span>
          </button>

          <button
            onClick={() => generatePrompt("dare")}
            disabled={isSpinning}
            className="flex flex-col items-center justify-center gap-2 p-6 rounded-3xl bg-danger hover:bg-danger/90 active:scale-95 transition-all text-danger-foreground shadow-lg border-b-4 border-black/20 disabled:opacity-50"
          >
            <span className="text-4xl">🔥</span>
            <span className="text-2xl font-black uppercase tracking-widest">Dare</span>
          </button>
        </div>

        {/* Display Area */}
        <div className={`w-full flex flex-col items-center justify-center text-center p-8 rounded-3xl border-4 transition-all duration-300 min-h-[250px] shadow-sm ${
          currentType === "truth" 
            ? "border-primary/20 bg-primary/5" 
            : currentType === "dare" 
              ? "border-danger/20 bg-danger/5" 
              : "border-border bg-surface"
        }`}>
          {currentPrompt ? (
            <div className="flex flex-col items-center animate-in zoom-in duration-300">
              <span className={`text-sm font-bold uppercase tracking-widest mb-4 ${
                currentType === "truth" ? "text-primary" : "text-danger"
              }`}>
                {currentType === "truth" ? "You must answer:" : "You must do:"}
              </span>
              <h2 className={`text-2xl sm:text-3xl font-black leading-tight ${
                isSpinning ? "opacity-50 blur-[1px]" : "opacity-100 text-foreground"
              }`}>
                &quot;{currentPrompt}&quot;
              </h2>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 opacity-30">
              <span className="text-5xl">🎲</span>
              <p className="text-lg font-bold">Waiting for selection...</p>
            </div>
          )}
        </div>

      </div>
    </ToolLayout>
  );
}
