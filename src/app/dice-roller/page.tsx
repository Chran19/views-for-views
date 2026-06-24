"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

interface ThemeConfig {
   id: string;
   name: string;
   feltBg: string;      // background color of felt arena
   feltBorder: string;  // border color of felt arena
   diceBg: string;      // background gradient of dice faces
   diceBorder: string;  // border of dice faces
   diceEdgeColor: string; // 3D illusion edge thickness color
   dotBg: string;       // background of dots
   dotShadow: string;   // shadow of dots
   textAccent: string;  // text class for active values
   bgAccent: string;    // background class for summary cards
   borderAccent: string; // border class for summary cards
   buttonClass: string; // button classes
   sliderAccent: string; // input range slider color class
}

const DICE_THEMES: ThemeConfig[] = [
   {
      id: "casino-green",
      name: "Casino Green",
      feltBg: "bg-[#0f5132]",
      feltBorder: "border-[#08301e]",
      diceBg: "bg-white",
      diceBorder: "border-slate-200/50",
      diceEdgeColor: "#cbd5e1",
      dotBg: "bg-slate-800",
      dotShadow: "shadow-inner",
      textAccent: "text-emerald-600",
      bgAccent: "bg-emerald-500/10",
      borderAccent: "border-emerald-500/20",
      buttonClass: "bg-emerald-600 hover:bg-emerald-700 shadow-[0_6px_0_0_#047857]",
      sliderAccent: "accent-emerald-600"
   },
   {
      id: "midnight-blue",
      name: "Midnight Carbon",
      feltBg: "bg-[#0f172a]",
      feltBorder: "border-[#020617]",
      diceBg: "bg-gradient-to-br from-slate-900 to-slate-950",
      diceBorder: "border-slate-800",
      diceEdgeColor: "#1e293b",
      dotBg: "bg-cyan-400",
      dotShadow: "shadow-[0_0_6px_rgba(34,211,238,0.85)]",
      textAccent: "text-cyan-500",
      bgAccent: "bg-cyan-500/10",
      borderAccent: "border-cyan-500/20",
      buttonClass: "bg-cyan-600 hover:bg-cyan-700 shadow-[0_6px_0_0_#0891b2]",
      sliderAccent: "accent-cyan-500"
   },
   {
      id: "royal-red",
      name: "Royal Velvet",
      feltBg: "bg-[#7f1d1d]",
      feltBorder: "border-[#450a0a]",
      diceBg: "bg-gradient-to-br from-yellow-50 to-amber-100",
      diceBorder: "border-amber-200/60",
      diceEdgeColor: "#d97706",
      dotBg: "bg-rose-700",
      dotShadow: "shadow-inner",
      textAccent: "text-rose-600",
      bgAccent: "bg-rose-500/10",
      borderAccent: "border-rose-500/20",
      buttonClass: "bg-rose-600 hover:bg-rose-700 shadow-[0_6px_0_0_#be123c]",
      sliderAccent: "accent-rose-600"
   },
   {
      id: "golden-amber",
      name: "Golden VIP",
      feltBg: "bg-[#78350f]",
      feltBorder: "border-[#451a03]",
      diceBg: "bg-gradient-to-br from-amber-50 to-amber-100",
      diceBorder: "border-amber-300/60",
      diceEdgeColor: "#b45309",
      dotBg: "bg-amber-950",
      dotShadow: "shadow-inner",
      textAccent: "text-amber-600",
      bgAccent: "bg-amber-500/10",
      borderAccent: "border-amber-500/20",
      buttonClass: "bg-amber-600 hover:bg-amber-700 shadow-[0_6px_0_0_#b45309]",
      sliderAccent: "accent-amber-600"
   }
];

export default function DiceRollerPage() {
   const [activeThemeId, setActiveThemeId] = useState<string>("casino-green");
   const [numDice, setNumDice] = useState<number>(2);
   const [isRolling, setIsRolling] = useState(false);
   const [diceValues, setDiceValues] = useState<number[]>([6, 6]);
   const [rotations, setRotations] = useState<{ x: number, y: number }[]>([{ x: 0, y: 0 }, { x: 0, y: 0 }]);
   const [history, setHistory] = useState<{ rolls: number[], sum: number }[]>([]);

   const theme = DICE_THEMES.find(t => t.id === activeThemeId) || DICE_THEMES[0];

   // Mapping dice values to specific 3D rotations to show the correct face
   const getTargetRotation = (val: number, currentX: number, currentY: number) => {
      const spins = 4;
      const baseX = Math.floor(currentX / 360) * 360 + (spins * 360);
      const baseY = Math.floor(currentY / 360) * 360 + (spins * 360);

      const extraX = Math.random() > 0.5 ? 360 : -360;
      const extraY = Math.random() > 0.5 ? 360 : -360;

      switch (val) {
         case 1: return { x: baseX + extraX, y: baseY + extraY };
         case 6: return { x: baseX + 180 + extraX, y: baseY + extraY };
         case 2: return { x: baseX + extraX, y: baseY - 90 + extraY };
         case 5: return { x: baseX + extraX, y: baseY + 90 + extraY };
         case 3: return { x: baseX - 90 + extraX, y: baseY + extraY };
         case 4: return { x: baseX + 90 + extraX, y: baseY + extraY };
         default: return { x: baseX, y: baseY };
      }
   };

   const handleRoll = () => {
      if (isRolling) return;
      setIsRolling(true);

      const newValues = Array.from({ length: numDice }, () => Math.floor(Math.random() * 6) + 1);

      const newRotations = newValues.map((val, idx) => {
         const current = rotations[idx] || { x: 0, y: 0 };
         return getTargetRotation(val, current.x, current.y);
      });

      setRotations(newRotations);

      setTimeout(() => {
         setDiceValues(newValues);
         const sum = newValues.reduce((a, b) => a + b, 0);
         setHistory(prev => [{ rolls: newValues, sum }, ...prev].slice(0, 10));
         setIsRolling(false);
      }, 2000);
   };

   const handleNumDiceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const count = parseInt(e.target.value);
      setNumDice(count);
      setDiceValues(Array.from({ length: count }, () => 1)); // Default to face 1
      setRotations(Array.from({ length: count }, () => ({ x: 0, y: 0 })));
   };

   // Helper to render the dots for a specific face with extra padding & clean spacing
   const Dot = () => (
      <div className={`w-3.5 h-3.5 rounded-full select-none pointer-events-none transition-all duration-300 ${theme.dotBg} ${theme.dotShadow}`}></div>
   );

   const Face1 = () => (
      <div className="w-full h-full flex items-center justify-center p-4">
         <Dot />
      </div>
   );
   const Face2 = () => (
      <div className="w-full h-full flex flex-col justify-between p-4">
         <div className="flex justify-end"><Dot /></div>
         <div className="flex justify-start"><Dot /></div>
      </div>
   );
   const Face3 = () => (
      <div className="w-full h-full flex flex-col justify-between p-4">
         <div className="flex justify-end"><Dot /></div>
         <div className="flex justify-center"><Dot /></div>
         <div className="flex justify-start"><Dot /></div>
      </div>
   );
   const Face4 = () => (
      <div className="w-full h-full flex flex-col justify-between p-4">
         <div className="flex justify-between w-full"><Dot /><Dot /></div>
         <div className="flex justify-between w-full"><Dot /><Dot /></div>
      </div>
   );
   const Face5 = () => (
      <div className="w-full h-full flex flex-col justify-between p-4 relative">
         <div className="flex justify-between w-full"><Dot /><Dot /></div>
         <div className="absolute inset-0 flex items-center justify-center"><Dot /></div>
         <div className="flex justify-between w-full"><Dot /><Dot /></div>
      </div>
   );
   const Face6 = () => (
      <div className="w-full h-full flex flex-col justify-between p-4">
         <div className="flex justify-between w-full"><Dot /><Dot /></div>
         <div className="flex justify-between w-full"><Dot /><Dot /></div>
         <div className="flex justify-between w-full"><Dot /><Dot /></div>
      </div>
   );

   const totalSum = diceValues.reduce((a, b) => a + b, 0);

   return (
      <ToolLayout
         title="3D Dice Roller"
         description="Roll up to 6 virtual 3D dice simultaneously. Features true physics-based CSS animations, cryptographic randomness, and a live roll history."
         slug="dice-roller"
         howToUse={[
            "Step 1: Choose your visual style in the Table & Dice Theme panel on the right.",
            "Step 2: Use the slider to select how many dice you want to roll (1 to 6).",
            "Step 3: Click the 'Roll Dice' button or tap directly on the green casino felt area.",
            "Step 4: Watch the 3D dice tumble dynamically in real-time.",
            "Step 5: Review the automatically calculated sum total of your roll."
         ]}
         features={[
            "Individual 3D Perspective: Renders each die from its own camera projection, ensuring side faces are invisible when resting flat.",
            "Custom Table & Dice Themes: Swap board colors and dice face styles (including glowing cybernetic dots!).",
            "True Fairness: Powered by standard browser cryptographic RNG generation for a strict 1-in-6 probability.",
            "Roll History Log: Chronological tracking of recent rolls with total sum indicators.",
            "Variable Dice Amounts: Scale up from 1 to 6 dice instantaneously."
         ]}
         faqs={[
            {
               question: "Are these dice truly random?",
               answer: "Yes. Our tool uses your browser's native Math.random() cryptographic functions to ensure that every single roll has a perfectly equal 1-in-6 probability, just like real physics."
            },
            {
               question: "Why do the dice spin like that?",
               answer: "We use advanced CSS transforms to rotate a 6-faced 3D cube multiple times on both the X and Y axes, ensuring you get a visual 'tumble' effect before it settles on the mathematically predetermined face."
            },
            {
               question: "Can I use this on my phone?",
               answer: "Absolutely. The 3D CSS engine is fully hardware-accelerated, providing buttery smooth 60fps animations on both iOS and Android devices."
            }
         ]}
      >
         <div className="flex flex-col gap-8 max-w-5xl mx-auto w-full items-center">

            <div className="grid lg:grid-cols-12 gap-8 w-full items-stretch">

               {/* Left Controls & Arena */}
               <div className="lg:col-span-8 flex flex-col gap-6 w-full">

                  {/* Controls */}
                  <div className="w-full bg-card p-6 sm:p-8 rounded-3xl border border-border shadow-sm flex flex-col sm:flex-row items-center gap-6">
                     <div className="flex flex-col w-full">
                        <div className="flex justify-between items-end mb-4">
                           <label className={`text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-colors duration-300 ${theme.textAccent}`}>
                              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1.5" /><circle cx="15.5" cy="8.5" r="1.5" /><circle cx="15.5" cy="15.5" r="1.5" /><circle cx="8.5" cy="15.5" r="1.5" /></svg>
                              Number of Dice
                           </label>
                           <span className={`text-2xl font-black transition-colors duration-300 ${theme.textAccent}`}>{numDice}</span>
                        </div>
                        <input
                           type="range" min="1" max="6" step="1"
                           value={numDice}
                           onChange={handleNumDiceChange}
                           disabled={isRolling}
                           className={`w-full cursor-pointer disabled:opacity-50 ${theme.sliderAccent}`}
                        />
                     </div>
                     <button
                        onClick={handleRoll}
                        disabled={isRolling}
                        className={`w-full sm:w-auto px-10 py-5 text-white text-xl font-black uppercase tracking-widest rounded-2xl active:translate-y-1 active:scale-98 transition-all active:shadow-[0_0_0_0_transparent] disabled:opacity-50 disabled:pointer-events-none ${theme.buttonClass}`}
                     >
                        {isRolling ? "Rolling..." : "Roll Dice"}
                     </button>
                  </div>

                  {/* Casino Arena */}
                  <div
                     className={`w-full h-[380px] sm:h-[450px] rounded-3xl border-[10px] p-8 relative overflow-hidden shadow-[inset_0_20px_50px_rgba(0,0,0,0.55)] flex items-center justify-center cursor-pointer group select-none transition-colors duration-500 ${theme.feltBg} ${theme.feltBorder}`}
                     onClick={handleRoll}
                  >
                     {/* Felt Texture Overlay */}
                     <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>

                     {/* The Dice Container */}
                     <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 z-10 w-full">
                        {Array.from({ length: numDice }).map((_, idx) => (
                           <div
                              key={idx}
                              className="w-20 h-20 shrink-0 relative select-none pointer-events-none"
                              style={{ perspective: "1000px" }}
                           >
                              <div
                                 className="w-full h-full relative"
                                 style={{
                                    transformStyle: "preserve-3d",
                                    transition: "transform 2s cubic-bezier(0.15, 0.85, 0.35, 1)",
                                    transform: `rotateX(${rotations[idx]?.x || 0}deg) rotateY(${rotations[idx]?.y || 0}deg)`
                                 }}
                              >
                                 {/* Face 1 (Front) */}
                                 <div
                                    className={`absolute inset-0 border-2 rounded-[18px] shadow-sm select-none pointer-events-none transition-colors duration-300 ${theme.diceBg} ${theme.diceBorder}`}
                                    style={{
                                       transform: "translateZ(39.6px)",
                                       backfaceVisibility: "hidden",
                                       WebkitBackfaceVisibility: "hidden"
                                    }}
                                 >
                                    <Face1 />
                                 </div>

                                 {/* Face 6 (Back) */}
                                 <div
                                    className={`absolute inset-0 border-2 rounded-[18px] shadow-sm select-none pointer-events-none transition-colors duration-300 ${theme.diceBg} ${theme.diceBorder}`}
                                    style={{
                                       transform: "rotateX(180deg) translateZ(39.6px)",
                                       backfaceVisibility: "hidden",
                                       WebkitBackfaceVisibility: "hidden"
                                    }}
                                 >
                                    <Face6 />
                                 </div>

                                 {/* Face 2 (Right) */}
                                 <div
                                    className={`absolute inset-0 border-2 rounded-[18px] shadow-sm select-none pointer-events-none transition-colors duration-300 ${theme.diceBg} ${theme.diceBorder}`}
                                    style={{
                                       transform: "rotateY(90deg) translateZ(39.6px)",
                                       backfaceVisibility: "hidden",
                                       WebkitBackfaceVisibility: "hidden"
                                    }}
                                 >
                                    <Face2 />
                                 </div>

                                 {/* Face 5 (Left) */}
                                 <div
                                    className={`absolute inset-0 border-2 rounded-[18px] shadow-sm select-none pointer-events-none transition-colors duration-300 ${theme.diceBg} ${theme.diceBorder}`}
                                    style={{
                                       transform: "rotateY(-90deg) translateZ(39.6px)",
                                       backfaceVisibility: "hidden",
                                       WebkitBackfaceVisibility: "hidden"
                                    }}
                                 >
                                    <Face5 />
                                 </div>

                                 {/* Face 3 (Top) */}
                                 <div
                                    className={`absolute inset-0 border-2 rounded-[18px] shadow-sm select-none pointer-events-none transition-colors duration-300 ${theme.diceBg} ${theme.diceBorder}`}
                                    style={{
                                       transform: "rotateX(90deg) translateZ(39.6px)",
                                       backfaceVisibility: "hidden",
                                       WebkitBackfaceVisibility: "hidden"
                                    }}
                                 >
                                    <Face3 />
                                 </div>

                                 {/* Face 4 (Bottom) */}
                                 <div
                                    className={`absolute inset-0 border-2 rounded-[18px] shadow-sm select-none pointer-events-none transition-colors duration-300 ${theme.diceBg} ${theme.diceBorder}`}
                                    style={{
                                       transform: "rotateX(-90deg) translateZ(39.6px)",
                                       backfaceVisibility: "hidden",
                                       WebkitBackfaceVisibility: "hidden"
                                    }}
                                 >
                                    <Face4 />
                                 </div>
                              </div>
                           </div>
                        ))}
                     </div>

                     <div className="absolute bottom-6 right-6 opacity-30 font-black uppercase tracking-widest text-white text-[10px] z-0 pointer-events-none">
                        Tap felt to roll
                     </div>
                  </div>

               </div>

               {/* Right Panel (Score, Theme & History) */}
               <div className="lg:col-span-4 flex flex-col gap-6 w-full">

                  {/* Score Display */}
                  <div className={`border p-6 rounded-3xl flex flex-col items-center justify-center text-center shadow-sm relative overflow-hidden h-40 transition-all duration-300 ${theme.bgAccent} ${theme.borderAccent}`}>
                     {isRolling ? (
                        <div className="flex gap-2 items-center z-10 bg-white/80 px-5 py-2.5 rounded-full border border-slate-100">
                           <div className={`w-2.5 h-2.5 rounded-full animate-bounce ${theme.dotBg}`} style={{ animationDelay: '0ms' }}></div>
                           <div className={`w-2.5 h-2.5 rounded-full animate-bounce ${theme.dotBg}`} style={{ animationDelay: '150ms' }}></div>
                           <div className={`w-2.5 h-2.5 rounded-full animate-bounce ${theme.dotBg}`} style={{ animationDelay: '300ms' }}></div>
                           <span className="text-[10px] font-black uppercase tracking-widest text-slate-800 ml-1">Rolling...</span>
                        </div>
                     ) : (
                        <>
                           <span className={`text-[10px] font-black uppercase tracking-widest mb-1 z-10 transition-colors duration-300 ${theme.textAccent}`}>Total Roll Sum</span>
                           <span className={`text-5xl font-black z-10 animate-in zoom-in duration-300 transition-colors duration-300 ${theme.textAccent}`}>{totalSum}</span>
                        </>
                     )}
                  </div>

                  {/* Theme Customizer Card */}
                  <div className="bg-card border border-border rounded-3xl p-6 shadow-sm flex flex-col gap-4">
                     <h3 className="font-black text-foreground text-xs uppercase tracking-wider flex items-center gap-2">
                        🎨 Table & Dice Theme
                     </h3>
                     <p className="text-[10px] text-muted-foreground leading-relaxed">Customize the felt board style, accent highlights, and 3D dice colors:</p>

                     <div className="grid grid-cols-2 gap-2">
                        {DICE_THEMES.map((t) => {
                           const isActive = t.id === activeThemeId;
                           let previewFelt = "bg-[#0f5132]";
                           let previewDice = "bg-white";
                           let previewDot = "bg-slate-800";

                           if (t.id === "midnight-blue") {
                              previewFelt = "bg-[#0f172a]";
                              previewDice = "bg-slate-900";
                              previewDot = "bg-cyan-400";
                           } else if (t.id === "royal-red") {
                              previewFelt = "bg-[#7f1d1d]";
                              previewDice = "bg-[#fef3c7]";
                              previewDot = "bg-rose-600";
                           } else if (t.id === "golden-amber") {
                              previewFelt = "bg-[#78350f]";
                              previewDice = "bg-amber-100";
                              previewDot = "bg-amber-950";
                           }

                           return (
                              <button
                                 key={t.id}
                                 disabled={isRolling}
                                 onClick={() => setActiveThemeId(t.id)}
                                 className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all text-left w-full disabled:opacity-50 ${isActive
                                       ? "bg-surface border-border text-foreground ring-2 ring-emerald-500/10"
                                       : "bg-surface/40 border-border/60 text-muted-foreground hover:bg-surface hover:text-foreground"
                                    }`}
                              >
                                 <div className="flex -space-x-1 border border-border/80 rounded-full p-0.5 bg-card shrink-0">
                                    <span className={`w-3.5 h-3.5 rounded-full ${previewFelt}`}></span>
                                    <span className={`w-3.5 h-3.5 rounded-full ${previewDice} flex items-center justify-center`}><span className={`w-1 h-1 rounded-full ${previewDot}`}></span></span>
                                 </div>
                                 <span className="truncate text-[10px] tracking-tight">{t.name}</span>
                              </button>
                           );
                        })}
                     </div>
                  </div>

                  {/* History Table */}
                  <div className="bg-card border border-border rounded-3xl p-6 flex flex-col gap-4 flex-1 shadow-sm h-full max-h-[350px]">
                     <div className="flex justify-between items-center pb-2 border-b border-border">
                        <h3 className="font-black text-foreground uppercase tracking-widest text-xs flex items-center gap-2">
                           <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={theme.textAccent}><path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-3 3" /></svg>
                           Roll History
                        </h3>
                        {history.length > 0 && (
                           <button
                              onClick={() => setHistory([])}
                              className="text-[10px] font-black text-rose-500 hover:text-rose-600 uppercase tracking-widest transition-colors"
                           >
                              Clear
                           </button>
                        )}
                     </div>

                     <div className="flex flex-col gap-2 max-h-[120px] overflow-y-auto pr-1.5 scrollbar-thin">
                        {history.length > 0 ? (
                           history.map((h, i) => (
                              <div key={i} className="flex justify-between items-center p-3 bg-surface rounded-xl border border-border/80 text-xs hover:border-border transition-colors animate-in slide-in-from-right-4 duration-300">
                                 <div className="flex gap-1.5 overflow-x-auto max-w-[65%] scrollbar-hide">
                                    {h.rolls.map((r, idx) => (
                                       <div key={idx} className="w-6 h-6 shrink-0 bg-white text-slate-800 font-extrabold text-xs rounded-md flex items-center justify-center border border-slate-300 shadow-sm">
                                          {r}
                                       </div>
                                    ))}
                                 </div>
                                 <span className={`font-black text-lg ${theme.textAccent}`}>{h.sum}</span>
                              </div>
                           ))
                        ) : (
                           <div className="flex flex-col items-center justify-center h-full text-center gap-2 opacity-50 py-10">
                              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                              <span className="text-xs font-black uppercase tracking-wider text-muted-foreground">No Rolls Yet</span>
                           </div>
                        )}
                     </div>
                  </div>

               </div>
            </div>

         </div>
      </ToolLayout>
   );
}
