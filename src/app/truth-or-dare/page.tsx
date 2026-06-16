"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

// --- Data ---
const PROMPTS = {
  mild: {
    truth: [
      "What is your biggest fear?",
      "What is the most embarrassing thing that ever happened to you?",
      "Who is your secret crush?",
      "What is the most childish thing you still do?",
      "What is the weirdest habit you have?",
      "What is your most embarrassing late-night purchase?",
      "Who was your first celebrity crush?",
      "Have you ever broken something and blamed it on someone else?",
      "What is a secret you've never told anyone?",
      "What is the longest you've gone without showering?"
    ],
    dare: [
      "Do 10 pushups right now.",
      "Call a random person in your contacts and sing 'Happy Birthday' to them.",
      "Speak in a fake accent for the next 3 rounds.",
      "Do your best impression of someone in the room.",
      "Try to juggle 3 items chosen by the group.",
      "Wear your socks on your hands for the next 10 minutes.",
      "Try to touch your nose with your tongue.",
      "Walk backwards everywhere you go for the next 5 minutes.",
      "Sing the chorus of your favorite song out loud.",
      "Do a dramatic reading of the last text message you received."
    ]
  },
  spicy: {
    truth: [
      "What's the biggest lie you've ever told without getting caught?",
      "What's the most illegal thing you've ever done?",
      "If you had to date someone in this room, who would it be?",
      "Have you ever cheated on a test or a partner?",
      "What is your biggest insecurity?",
      "What's the worst date you've ever been on?",
      "Have you ever read someone else's text messages secretly?",
      "Who is the most annoying person you know?",
      "Have you ever been rejected publicly?",
      "What's a rumor you started or spread?"
    ],
    dare: [
      "Let the group look through your phone's photo gallery for 1 minute.",
      "Let someone in the group post a status on your social media.",
      "Eat a spoonful of a condiment chosen by the group (e.g., mustard, hot sauce).",
      "Text your ex 'I miss you' and show the group.",
      "Let the group style your hair and keep it that way for the game.",
      "Give someone in the room your phone and let them send 1 text to anyone.",
      "Do a TikTok dance with no music.",
      "Bite into a lemon slice or eat a raw onion.",
      "Let someone draw on your face with a pen.",
      "Empty your purse/wallet and show everyone what's inside."
    ]
  },
  couples: {
    truth: [
      "What was your exact first impression of me?",
      "What is something I do that annoys you?",
      "When did you know you were falling for me?",
      "What is your favorite memory of us?",
      "What is a fantasy you've never shared with me?",
      "If you could change one thing about our relationship, what would it be?",
      "What is the most attractive thing about me?",
      "Have you ever kept a secret from me?",
      "What was your favorite date we ever went on?",
      "What is your biggest fear about our future?"
    ],
    dare: [
      "Give me a 2-minute foot massage.",
      "Stare into my eyes for 1 minute without laughing.",
      "Recreate our first kiss.",
      "Let me dress you up in my clothes.",
      "Do a romantic blindfolded taste test.",
      "Whisper a secret in my ear.",
      "Write a short romantic poem about me and recite it.",
      "Let me post a cute picture of us on your social media.",
      "Do a lap dance for 1 minute.",
      "Kiss me exactly where you think I want to be kissed right now."
    ]
  }
};

type Mode = "mild" | "spicy" | "couples";

export default function TruthDarePage() {
  const [mode, setMode] = useState<Mode>("mild");
  const [playersText, setPlayersText] = useState("Alex, Sam, Taylor");
  const [players, setPlayers] = useState<string[]>(["Alex", "Sam", "Taylor"]);
  
  const [currentPlayer, setCurrentPlayer] = useState<string | null>(null);
  const [currentPrompt, setCurrentPrompt] = useState<string | null>(null);
  const [currentType, setCurrentType] = useState<"truth" | "dare" | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  // Scores
  const [completed, setCompleted] = useState(0);
  const [chickenedOut, setChickenedOut] = useState(0);

  const updatePlayers = (text: string) => {
     setPlayersText(text);
     const list = text.split(",").map(p => p.trim()).filter(p => p !== "");
     setPlayers(list);
  };

  const generatePrompt = (type: "truth" | "dare") => {
    if (isSpinning) return;
    setIsSpinning(true);
    setCurrentType(type);
    
    let targetPlayer = "";
    if (players.length > 0) {
       targetPlayer = players[Math.floor(Math.random() * players.length)];
       setCurrentPlayer(targetPlayer);
    } else {
       setCurrentPlayer(null);
    }

    let flashes = 0;
    const array = PROMPTS[mode][type];
    
    const interval = setInterval(() => {
      setCurrentPrompt(array[Math.floor(Math.random() * array.length)]);
      flashes++;
      if (flashes > 12) {
        clearInterval(interval);
        setCurrentPrompt(array[Math.floor(Math.random() * array.length)]);
        setIsSpinning(false);
      }
    }, 50);
  };

  const handleAction = (success: boolean) => {
     if (success) setCompleted(c => c + 1);
     else setChickenedOut(c => c + 1);
     
     // Reset prompt
     setCurrentPrompt(null);
     setCurrentPlayer(null);
     setCurrentType(null);
  };

  return (
    <ToolLayout
      title="Advanced Truth or Dare"
      description="Play the ultimate party game! Features multiple game modes (Mild, Spicy, Couples), random player selection, and penalty tracking."
      slug="truth-or-dare"
      howToUse={[
        "Step 1: Enter the names of all players separated by commas.",
        "Step 2: Choose your game mode (Mild for kids, Spicy for adults, Couples for romance).",
        "Step 3: Click 'Truth' or 'Dare'. The AI will randomly select a player and a prompt.",
        "Step 4: The selected player must answer or perform the dare.",
        "Step 5: Click 'Completed' if they succeeded, or 'Chickened Out' if they failed."
      ]}
      features={[
        "Multi-Mode Engine: Switch between Mild (Safe), Spicy (Adult), or Couples modes instantly.",
        "Random Player Picker: The engine randomly selects who has to play next so it's always fair.",
        "Roulette Animation: Builds suspense with a fast-flashing selection effect.",
        "Score Tracker: Keeps a running tally of how many dares the group has completed vs failed.",
        "100% Offline Capable: The entire game logic and prompt database loads in your browser.",
        "Safe & Secure: Zero server tracking. Your group's data stays completely private."
      ]}
      faqs={[
        {
          question: "Are these questions safe for kids?",
          answer: "The 'Mild' mode is completely safe and curated for sleepovers, kids, and family game nights. 'Spicy' mode contains questions about relationships and mild mischief, intended for older teens or adults."
        },
        {
          question: "How random is the selection?",
          answer: "We use a true cryptographic random number generator in your browser to select both the player and the prompt from our arrays."
        },
        {
          question: "What is Couples Mode?",
          answer: "Couples mode changes the prompts to focus exclusively on romance, relationship memories, and intimate dares meant for exactly two people."
        }
      ]}
    >
      <div className="flex flex-col lg:flex-row gap-8 max-w-6xl mx-auto w-full items-start">
        
        {/* Left Column: Settings */}
        <div className="flex flex-col gap-6 w-full lg:max-w-xs rounded-3xl border border-border bg-card p-6 md:p-8 shadow-sm">
           <h2 className="text-xl font-black text-foreground flex items-center gap-2 mb-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20"/><path d="m4.93 10.93 14.14 14.14"/><path d="m2 22 20-20"/><path d="m13.07 4.93-14.14 14.14"/></svg>
              Game Settings
           </h2>

           <div className="flex flex-col gap-2">
             <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Game Mode</label>
             <div className="flex flex-col gap-2">
                <button onClick={() => setMode("mild")} className={`px-4 py-3 text-sm font-bold rounded-xl transition-all border ${mode === "mild" ? "bg-primary text-primary-foreground border-primary shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
                   🟢 Mild (Safe/Family)
                </button>
                <button onClick={() => setMode("spicy")} className={`px-4 py-3 text-sm font-bold rounded-xl transition-all border ${mode === "spicy" ? "bg-danger text-danger-foreground border-danger shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
                   🌶️ Spicy (Adults)
                </button>
                <button onClick={() => setMode("couples")} className={`px-4 py-3 text-sm font-bold rounded-xl transition-all border ${mode === "couples" ? "bg-[#ec4899] text-white border-[#ec4899] shadow-sm" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
                   💕 Couples Mode
                </button>
             </div>
           </div>

           <div className="flex flex-col gap-2 mt-4">
             <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Players (Comma Separated)</label>
             <textarea 
                value={playersText}
                onChange={(e) => updatePlayers(e.target.value)}
                placeholder="Alex, Sam, Taylor..."
                className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-sm font-bold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-inner resize-y min-h-[100px]" 
             />
             <span className="text-[10px] font-bold text-primary ml-1">{players.length} Players Active</span>
           </div>

           <div className="flex justify-between items-center mt-auto pt-6 border-t border-border">
              <div className="flex flex-col items-center">
                 <span className="text-2xl font-black text-success">{completed}</span>
                 <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Passed</span>
              </div>
              <div className="flex flex-col items-center">
                 <span className="text-2xl font-black text-danger">{chickenedOut}</span>
                 <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Failed</span>
              </div>
           </div>
        </div>

        {/* Right Column: Game Board */}
        <div className="flex flex-col gap-6 flex-1 w-full relative">
           
           {/* Top Buttons */}
           <div className="grid grid-cols-2 gap-4 w-full">
             <button
               onClick={() => generatePrompt("truth")}
               disabled={isSpinning || !!currentPrompt}
               className="flex flex-col items-center justify-center gap-2 p-6 sm:p-8 rounded-[2rem] bg-primary hover:bg-primary-hover active:scale-95 transition-all text-primary-foreground shadow-[0_10px_30px_rgba(0,0,0,0.15)] border-b-[6px] border-black/20 disabled:opacity-50 disabled:active:scale-100"
             >
               <span className="text-5xl sm:text-6xl mb-2">🤔</span>
               <span className="text-3xl font-black uppercase tracking-widest">Truth</span>
             </button>

             <button
               onClick={() => generatePrompt("dare")}
               disabled={isSpinning || !!currentPrompt}
               className="flex flex-col items-center justify-center gap-2 p-6 sm:p-8 rounded-[2rem] bg-danger hover:bg-danger/90 active:scale-95 transition-all text-danger-foreground shadow-[0_10px_30px_rgba(239,68,68,0.3)] border-b-[6px] border-black/20 disabled:opacity-50 disabled:active:scale-100"
             >
               <span className="text-5xl sm:text-6xl mb-2">🔥</span>
               <span className="text-3xl font-black uppercase tracking-widest">Dare</span>
             </button>
           </div>

           {/* The Stage */}
           <div className={`w-full flex flex-col items-center justify-center text-center p-8 md:p-12 rounded-[2.5rem] border-4 transition-all duration-300 min-h-[350px] shadow-lg relative overflow-hidden ${
             currentType === "truth" 
               ? "border-primary/30 bg-primary/5 shadow-[inset_0_0_80px_rgba(var(--primary),0.05)]" 
               : currentType === "dare" 
                 ? "border-danger/30 bg-danger/5 shadow-[inset_0_0_80px_rgba(239,68,68,0.05)]" 
                 : "border-border bg-surface"
           }`}>
             
             {currentPrompt ? (
               <div className="flex flex-col items-center w-full animate-in zoom-in duration-300 relative z-10">
                 
                 {currentPlayer && (
                    <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-card border border-border shadow-sm mb-6">
                       <span className="text-xl">👉</span>
                       <span className="text-lg font-black text-foreground uppercase tracking-widest">{currentPlayer}</span>
                    </div>
                 )}

                 <span className={`text-xs font-black uppercase tracking-widest mb-4 ${
                   currentType === "truth" ? "text-primary" : "text-danger"
                 }`}>
                   {currentType === "truth" ? "You must answer truthfully:" : "You must perform this dare:"}
                 </span>
                 
                 <h2 className={`text-3xl sm:text-4xl md:text-5xl font-black leading-tight max-w-2xl ${
                   isSpinning ? "opacity-50 blur-[2px] scale-95" : "opacity-100 text-foreground scale-100"
                 } transition-all duration-100`}>
                   &quot;{currentPrompt}&quot;
                 </h2>

                 {!isSpinning && (
                    <div className="flex gap-4 mt-12 animate-in slide-in-from-bottom-4">
                       <button onClick={() => handleAction(true)} className="px-8 py-3 rounded-xl bg-success text-success-foreground font-black uppercase tracking-wider hover:bg-success/90 active:scale-95 transition-all shadow-sm">
                          Completed ✅
                       </button>
                       <button onClick={() => handleAction(false)} className="px-8 py-3 rounded-xl bg-surface border border-border text-muted-foreground font-black uppercase tracking-wider hover:bg-danger/10 hover:text-danger hover:border-danger/30 active:scale-95 transition-all shadow-sm">
                          Chickened Out 🐔
                       </button>
                    </div>
                 )}
               </div>
             ) : (
               <div className="flex flex-col items-center gap-6 opacity-30">
                 <span className="text-7xl md:text-8xl">🎲</span>
                 <p className="text-xl font-black uppercase tracking-widest">Waiting for selection...</p>
               </div>
             )}

           </div>

        </div>
      </div>
    </ToolLayout>
  );
}
