"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Flame, Heart, Settings, Users, Check, Trophy, CheckCircle2, XCircle, ArrowLeft, MessageSquare, Zap, Dices } from "lucide-react";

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
      "Eat a spoonful of a condiment chosen by the group (e.g., mysql, mustard, hot sauce).",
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
type GameTheme = "neon" | "cyberpunk" | "sunset" | "frost";

const THEME_STYLES = {
  neon: {
    name: "Midnight Neon",
    pageBg: "dark:from-indigo-950/40 dark:via-purple-950/20 dark:to-background from-indigo-50 via-purple-50/50 to-background",
    primaryBg: "from-blue-600 via-indigo-500 to-purple-500 hover:shadow-indigo-500/30 text-white",
    dareBg: "from-pink-500 via-fuchsia-500 to-rose-500 hover:shadow-pink-500/30 text-white",
    truthAccent: "text-indigo-600 dark:text-indigo-400",
    dareAccent: "text-pink-600 dark:text-pink-400",
    borderTruth: "border-indigo-500/30",
    borderDare: "border-pink-500/30",
    glowTruth: "bg-indigo-500/5",
    glowDare: "bg-pink-500/5",
    activeCategory: "bg-indigo-500/10 border-indigo-500/50 text-indigo-700 dark:text-indigo-400 font-bold",
    pillActive: "bg-indigo-500 text-white shadow-md shadow-indigo-500/30",
    sidebarBg: "bg-muted/50 dark:bg-card/40 border-border/60",
  },
  cyberpunk: {
    name: "Cyberpunk Tech",
    pageBg: "dark:from-cyan-950/40 dark:via-teal-950/20 dark:to-background from-cyan-50 via-teal-50/50 to-background",
    primaryBg: "from-cyan-500 to-teal-400 hover:shadow-cyan-400/30 text-black font-extrabold",
    dareBg: "from-yellow-400 to-amber-500 hover:shadow-yellow-400/30 text-black font-extrabold",
    truthAccent: "text-cyan-700 dark:text-cyan-400",
    dareAccent: "text-amber-600 dark:text-yellow-400",
    borderTruth: "border-cyan-500/30",
    borderDare: "border-yellow-500/30",
    glowTruth: "bg-cyan-500/5",
    glowDare: "bg-yellow-500/5",
    activeCategory: "bg-cyan-500/10 border-cyan-500/50 text-cyan-700 dark:text-cyan-400 font-bold",
    pillActive: "bg-cyan-500 text-black shadow-md shadow-cyan-500/30 font-bold",
    sidebarBg: "bg-muted/50 dark:bg-card/40 border-border/60",
  },
  sunset: {
    name: "Sunset Ridge",
    pageBg: "dark:from-amber-950/40 dark:via-orange-950/20 dark:to-background from-amber-50 via-orange-50/50 to-background",
    primaryBg: "from-amber-500 to-orange-500 hover:shadow-amber-500/30 text-white",
    dareBg: "from-red-500 to-rose-600 hover:shadow-red-500/30 text-white",
    truthAccent: "text-amber-700 dark:text-amber-500",
    dareAccent: "text-red-600 dark:text-red-500",
    borderTruth: "border-amber-500/30",
    borderDare: "border-red-500/30",
    glowTruth: "bg-amber-500/5",
    glowDare: "bg-red-500/5",
    activeCategory: "bg-amber-500/10 border-amber-500/50 text-amber-700 dark:text-amber-500 font-bold",
    pillActive: "bg-amber-500 text-white shadow-md shadow-amber-500/30",
    sidebarBg: "bg-muted/50 dark:bg-card/40 border-border/60",
  },
  frost: {
    name: "Frost Cool",
    pageBg: "dark:from-sky-950/40 dark:via-blue-950/20 dark:to-background from-sky-50 via-blue-50/50 to-background",
    primaryBg: "from-sky-400 to-blue-500 hover:shadow-sky-500/30 text-white",
    dareBg: "from-teal-400 to-emerald-500 hover:shadow-teal-500/30 text-white",
    truthAccent: "text-sky-700 dark:text-sky-400",
    dareAccent: "text-teal-700 dark:text-teal-400",
    borderTruth: "border-sky-500/30",
    borderDare: "border-teal-500/30",
    glowTruth: "bg-sky-500/5",
    glowDare: "bg-teal-500/5",
    activeCategory: "bg-sky-500/10 border-sky-500/50 text-sky-700 dark:text-sky-400 font-bold",
    pillActive: "bg-sky-500 text-white shadow-md shadow-sky-500/30",
    sidebarBg: "bg-muted/50 dark:bg-card/40 border-border/60",
  }
};

export default function TruthOrDarePage() {
  const [mode, setMode] = useState<Mode>("mild");
  const [gameTheme, setGameTheme] = useState<GameTheme>("neon");

  const [playersText, setPlayersText] = useState("Alex, Sam, Taylor");
  const [players, setPlayers] = useState<string[]>(["Alex", "Sam", "Taylor"]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);

  const [currentPlayer, setCurrentPlayer] = useState<string | null>(null);
  const [currentPrompt, setCurrentPrompt] = useState<string | null>(null);
  const [currentType, setCurrentType] = useState<"truth" | "dare" | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  // Scores
  const [completed, setCompleted] = useState(3);
  const [chickenedOut, setChickenedOut] = useState(0);

  // Open controllers
  const [isPlayersOpen, setIsPlayersOpen] = useState(false);
  const [isThemeOpen, setIsThemeOpen] = useState(false);

  const updatePlayers = (text: string) => {
    setPlayersText(text);
    const list = text.split(",").map(p => p.trim()).filter(p => p !== "");
    setPlayers(list);
    setCurrentPlayerIndex(0);
  };

  const generatePrompt = (type: "truth" | "dare") => {
    if (isSpinning) return;
    setIsSpinning(true);
    setCurrentType(type);

    let targetPlayer = "";
    if (players.length > 0) {
      targetPlayer = players[currentPlayerIndex % players.length];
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

    // Move to next player
    if (players.length > 0) {
      setCurrentPlayerIndex((prev) => (prev + 1) % players.length);
    }
  };

  const t = THEME_STYLES[gameTheme];

  return (
    <div className={`min-h-screen w-full bg-background bg-gradient-to-br ${t.pageBg} text-foreground relative py-8 px-4 sm:px-6 lg:px-12 font-sans transition-all duration-500 overflow-x-hidden flex flex-col justify-start items-center`}>
      
      {/* Immersive Background Nodes */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-pink-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Header Area */}
      <div className="w-full max-w-7xl mb-8 flex flex-col sm:flex-row justify-between items-center gap-4 z-10">
        <Link href="/" className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors py-3 px-5 rounded-xl bg-muted/80 backdrop-blur-sm shadow-sm border border-border/50 self-start">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
        <div className="text-center sm:text-right hidden sm:block">
          <span className="text-xs font-black tracking-widest text-muted-foreground uppercase opacity-80">Kaizer Games Hub</span>
        </div>
      </div>

      {/* Core Grid Layout */}
      <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-start z-10 flex-1">
        
        {/* ================= LEFT COLUMN: CONFIGURATION ================= */}
        <div className={`lg:col-span-4 rounded-[32px] border ${t.sidebarBg} backdrop-blur-xl p-8 flex flex-col justify-between min-h-[650px] transition-all duration-500 relative shadow-sm`}>
          
          <div className="space-y-10">
            {/* Game Config Title */}
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-sm border border-primary/20">
                <Settings className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-black uppercase tracking-wide text-foreground">Game Configuration</h2>
                <p className="text-sm text-muted-foreground">Set up your Truth or Dare game</p>
              </div>
            </div>

            {/* Select Category */}
            <div className="space-y-4">
              <label className="text-[11px] font-black uppercase tracking-widest text-muted-foreground ml-1">Select Category</label>
              <div className="flex flex-col gap-3">
                
                {/* Mild Card */}
                <button
                  onClick={() => setMode("mild")}
                  className={`flex items-center justify-between px-6 py-5 text-sm font-bold rounded-[20px] border text-left transition-all active:scale-[0.98] cursor-pointer w-full shadow-sm ${
                    mode === "mild"
                      ? t.activeCategory
                      : "bg-card/60 border-border/50 text-muted-foreground hover:text-foreground hover:bg-card/80"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <Shield className="w-5 h-5 shrink-0" />
                    <span>Mild (Safe / Family)</span>
                  </div>
                  {mode === "mild" && (
                    <div className="w-5 h-5 rounded-full bg-current/20 text-current flex items-center justify-center border border-current/30">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}
                </button>

                {/* Spicy Card */}
                <button
                  onClick={() => setMode("spicy")}
                  className={`flex items-center justify-between px-6 py-5 text-sm font-bold rounded-[20px] border text-left transition-all active:scale-[0.98] cursor-pointer w-full shadow-sm ${
                    mode === "spicy"
                      ? "bg-rose-500/10 border-rose-500/50 text-rose-600 dark:text-rose-400 font-bold"
                      : "bg-card/60 border-border/50 text-muted-foreground hover:text-foreground hover:bg-card/80"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <Flame className="w-5 h-5 shrink-0" />
                    <span>Spicy (Party / Adults)</span>
                  </div>
                  {mode === "spicy" && (
                    <div className="w-5 h-5 rounded-full bg-current/20 text-current flex items-center justify-center border border-current/30">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}
                </button>

                {/* Couples Card */}
                <button
                  onClick={() => setMode("couples")}
                  className={`flex items-center justify-between px-6 py-5 text-sm font-bold rounded-[20px] border text-left transition-all active:scale-[0.98] cursor-pointer w-full shadow-sm ${
                    mode === "couples"
                      ? "bg-violet-500/10 border-violet-500/50 text-violet-600 dark:text-violet-400 font-bold"
                      : "bg-card/60 border-border/50 text-muted-foreground hover:text-foreground hover:bg-card/80"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <Heart className="w-5 h-5 shrink-0" />
                    <span>Couples (Romantic)</span>
                  </div>
                  {mode === "couples" && (
                    <div className="w-5 h-5 rounded-full bg-current/20 text-current flex items-center justify-center border border-current/30">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}
                </button>

              </div>
            </div>
          </div>

          {/* Bottom 3D Glow Dice Image */}
          <div className="mt-12 flex justify-center items-center pointer-events-none select-none relative mb-4">
            <div className="absolute inset-0 bg-primary/20 rounded-full blur-[40px] w-48 h-48 mx-auto dark:opacity-60 opacity-30" />
            <img
              src="/truth_or_dare_dice.png"
              alt="Truth or Dare Dice"
              className="w-56 h-56 object-contain relative animate-[bounce_4s_infinite_ease-in-out]"
            />
          </div>

        </div>

        {/* ================= RIGHT COLUMN: GAMEPLAY BOARD ================= */}
        <div className="lg:col-span-8 flex flex-col gap-6 w-full">
          
          {/* Top Panel Actions (Edit Players & Theme Dropdown) */}
          <div className="flex items-center justify-between gap-4 w-full relative">
            
            {/* Edit Players Toggle */}
            <button
              onClick={() => setIsPlayersOpen(!isPlayersOpen)}
              className="flex items-center gap-2 px-5 py-3 text-sm font-bold rounded-[18px] border bg-muted/70 border-border/60 text-muted-foreground hover:text-foreground hover:bg-muted transition-all active:scale-[0.98] cursor-pointer shadow-sm"
            >
              <Users className="w-4 h-4" />
              <span>{isPlayersOpen ? "Close Player Editor" : `Edit Players (${players.length})`}</span>
            </button>

            {/* Theme Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsThemeOpen(!isThemeOpen)}
                className="flex items-center gap-2 px-5 py-3 text-sm font-bold rounded-[18px] border bg-muted/70 border-border/60 text-muted-foreground hover:text-foreground hover:bg-muted transition-all active:scale-[0.98] cursor-pointer shadow-sm"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
                <span>Theme: {t.name}</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={`transition-transform duration-200 ${isThemeOpen ? "rotate-180" : ""}`}><path d="m6 9 6 6 6-6"/></svg>
              </button>

              <AnimatePresence>
                {isThemeOpen && (
                  <>
                    <div className="fixed inset-0 z-20" onClick={() => setIsThemeOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-52 rounded-[20px] border border-border bg-card/95 backdrop-blur-xl p-2 shadow-2xl z-30"
                    >
                      {Object.entries(THEME_STYLES).map(([key, value]) => {
                        const isSelected = gameTheme === key;
                        return (
                          <button
                            key={key}
                            onClick={() => {
                              setGameTheme(key as GameTheme);
                              setIsThemeOpen(false);
                            }}
                            className={`flex items-center justify-between w-full px-4 py-3 text-sm font-semibold rounded-xl text-left transition-all cursor-pointer ${
                              isSelected
                                ? "bg-primary/10 text-primary font-bold"
                                : "hover:bg-muted text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            <span>{value.name}</span>
                            <span className={`w-2.5 h-2.5 rounded-full ${
                              key === "neon" ? "bg-indigo-500" :
                              key === "cyberpunk" ? "bg-cyan-500" :
                              key === "sunset" ? "bg-amber-500" : "bg-sky-500"
                            }`} />
                          </button>
                        );
                      })}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

          </div>

          {/* Collapsible Player Config Editor Panel */}
          <AnimatePresence>
            {isPlayersOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0, scale: 0.98 }}
                animate={{ opacity: 1, height: "auto", scale: 1 }}
                exit={{ opacity: 0, height: 0, scale: 0.98 }}
                className="w-full border border-border/80 bg-card/50 backdrop-blur-md rounded-[24px] p-6 shadow-sm overflow-hidden"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Players (Comma Separated)</label>
                    <span className="text-[11px] font-bold text-muted-foreground">{players.length} Active Players</span>
                  </div>
                  <textarea
                    value={playersText}
                    onChange={(e) => updatePlayers(e.target.value)}
                    placeholder="Enter names, e.g. Alex, Sam, Taylor"
                    className="w-full rounded-2xl border border-border bg-background px-5 py-4 text-sm font-semibold text-foreground focus:border-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/10 shadow-inner resize-y min-h-[100px] custom-scrollbar"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Player Queue Row */}
          {players.length > 0 && (
            <div className="w-full flex items-center gap-5 bg-card/40 border border-border/50 rounded-[24px] px-6 py-5 shadow-sm backdrop-blur-sm">
              <span className="text-[11px] font-black uppercase tracking-widest text-muted-foreground whitespace-nowrap">Player Queue:</span>
              <div className="flex items-center gap-3 overflow-x-auto custom-scrollbar scrollbar-none">
                {players.map((name, idx) => {
                  const isActive = idx === (currentPlayerIndex % players.length);
                  return (
                    <div
                      key={idx}
                      className={`px-4 py-2 text-sm font-bold rounded-full transition-all duration-300 flex items-center gap-2 whitespace-nowrap border ${
                        isActive
                          ? `border-primary/50 ${t.pillActive}`
                          : "bg-muted/50 border-border/40 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {isActive && <span className={`w-2 h-2 rounded-full ${gameTheme === 'cyberpunk' ? 'bg-black' : 'bg-white'} animate-pulse`} />}
                      <span>{name}</span>
                      {isActive && (
                        <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md ${gameTheme === 'cyberpunk' ? 'bg-black/20 text-black' : 'bg-white/25 text-white'}`}>
                          Active
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Truth / Dare Actions Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
            
            {/* Truth Action Card */}
            <button
              onClick={() => generatePrompt("truth")}
              disabled={isSpinning || !!currentPrompt}
              className={`group flex flex-col items-center justify-center text-center p-10 rounded-[32px] bg-gradient-to-br ${t.primaryBg} active:scale-[0.98] transition-all cursor-pointer shadow-lg relative overflow-hidden`}
            >
              <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="h-16 w-16 rounded-[20px] bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-md mb-5 group-hover:scale-110 transition-transform duration-300">
                <MessageSquare className="w-8 h-8 text-current" />
              </div>
              <span className="text-3xl font-black uppercase tracking-widest mb-1">Truth</span>
              <span className="text-sm opacity-80 font-semibold tracking-wide">Reveal honest truths</span>
            </button>

            {/* Dare Action Card */}
            <button
              onClick={() => generatePrompt("dare")}
              disabled={isSpinning || !!currentPrompt}
              className={`group flex flex-col items-center justify-center text-center p-10 rounded-[32px] bg-gradient-to-br ${t.dareBg} active:scale-[0.98] transition-all cursor-pointer shadow-lg relative overflow-hidden`}
            >
              <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="h-16 w-16 rounded-[20px] bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-md mb-5 group-hover:scale-110 transition-transform duration-300">
                <Zap className="w-8 h-8 text-current" />
              </div>
              <span className="text-3xl font-black uppercase tracking-widest mb-1">Dare</span>
              <span className="text-sm opacity-80 font-semibold tracking-wide">Take on exciting challenges</span>
            </button>

          </div>

          {/* Gameplay Stage Card */}
          <div className={`w-full flex flex-col items-center justify-center text-center p-8 sm:p-14 rounded-[36px] border-2 border-dashed border-border/80 transition-all duration-300 min-h-[380px] relative overflow-hidden bg-card/30 backdrop-blur-md shadow-sm ${
            currentType === "truth"
              ? `${t.borderTruth} ${t.glowTruth} border-solid`
              : currentType === "dare"
                ? `${t.borderDare} ${t.glowDare} border-solid`
                : ""
          }`}>
            
            <AnimatePresence mode="wait">
              {currentPrompt ? (
                <motion.div
                  key="prompt"
                  initial={{ opacity: 0, scale: 0.95, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -15 }}
                  className="flex flex-col items-center w-full relative z-10"
                >
                  {currentPlayer && (
                    <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-card border border-border shadow-sm mb-6 animate-pulse">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Active Turn:</span>
                      <span className="text-sm font-black text-foreground uppercase tracking-wider">{currentPlayer}</span>
                    </div>
                  )}

                  <span className={`text-xs font-black uppercase tracking-widest mb-4 ${
                    currentType === "truth" ? t.truthAccent : t.dareAccent
                  }`}>
                    {currentType === "truth" ? "Answer the following question truthfully" : "Complete the following action"}
                  </span>
                  
                  <h2 className={`text-3xl sm:text-4xl font-black leading-tight max-w-3xl px-4 ${
                    isSpinning ? "opacity-30 blur-[2px] scale-98" : "opacity-100 text-foreground scale-100"
                  } transition-all duration-100 font-sans`}>
                    &quot;{currentPrompt}&quot;
                  </h2>

                  {!isSpinning && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="flex gap-4 mt-12"
                    >
                      <button
                        onClick={() => handleAction(true)}
                        className="flex items-center gap-2 px-8 py-4 rounded-2xl bg-emerald-500 text-white font-bold text-sm uppercase tracking-wider hover:bg-emerald-600 hover:shadow-lg hover:shadow-emerald-500/20 active:scale-[0.98] transition-all shadow-md cursor-pointer"
                      >
                        <Check className="w-5 h-5 stroke-[3]" />
                        <span>Success</span>
                      </button>
                      <button
                        onClick={() => handleAction(false)}
                        className="flex items-center gap-2 px-8 py-4 rounded-2xl bg-muted border border-border/80 text-muted-foreground font-bold text-sm uppercase tracking-wider hover:bg-rose-500/10 hover:text-rose-500 hover:border-rose-500/30 active:scale-[0.98] transition-all shadow-md cursor-pointer"
                      >
                        <XCircle className="w-5 h-5" />
                        <span>Pass / Skip</span>
                      </button>
                    </motion.div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.8 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-5"
                >
                  <div className="flex h-20 w-20 items-center justify-center rounded-[24px] bg-muted/50 border border-border shadow-inner relative">
                    <div className="absolute inset-0 bg-primary/10 rounded-[24px] animate-ping opacity-45 pointer-events-none" />
                    <Dices className="w-10 h-10 text-muted-foreground/80 animate-[spin_10s_infinite_linear]" strokeWidth={1.5} />
                  </div>
                  <div className="mt-2">
                    <h3 className="text-2xl font-black uppercase tracking-wider text-foreground mb-1">Ready to Play?</h3>
                    <p className="text-sm text-muted-foreground font-medium">Select Truth or Dare to get started</p>
                  </div>
                  <div className="flex justify-center items-center mt-3 opacity-50">
                    <svg width="60" height="8" viewBox="0 0 48 6" fill="none" className="text-primary/30"><path d="M0 3C4 0 8 0 12 3S20 6 24 3 32 0 36 3 44 6 48 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>

          {/* Scoreboard Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between bg-card/50 border border-border/50 rounded-[24px] px-8 py-5 shadow-sm w-full gap-4 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <Trophy className="w-6 h-6 text-amber-500" />
              <span className="text-[11px] font-black uppercase tracking-widest text-foreground">Performance Scoreboard</span>
            </div>
            
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Succeeded:</span>
                <span className="text-xl font-black text-emerald-500 leading-none">{completed}</span>
              </div>
              
              <div className="w-px h-6 bg-border/80" />

              <div className="flex items-center gap-3">
                <XCircle className="w-5 h-5 text-rose-500" />
                <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Skipped:</span>
                <span className="text-xl font-black text-rose-500 leading-none">{chickenedOut}</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
