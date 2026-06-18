"use client";

import { useState, useEffect, useCallback } from "react";
import ToolLayout from "@/components/ToolLayout";
import { motion, AnimatePresence } from "framer-motion";
import { MousePointer2, Server, Code, Building2, Globe, BrainCircuit, Gift } from "lucide-react";

type Building = {
  id: string;
  name: string;
  baseCost: number;
  cps: number;
  icon: React.ReactNode;
  desc: string;
};

const BUILDINGS: Building[] = [
  { id: 'cursor', name: 'Auto-Clicker', baseCost: 15, cps: 0.1, icon: <MousePointer2 className="w-8 h-8" />, desc: 'Clicks once every 10 seconds.' },
  { id: 'server', name: 'Server Rack', baseCost: 100, cps: 1, icon: <Server className="w-8 h-8" />, desc: 'Mines coins slowly.' },
  { id: 'dev', name: 'Developer', baseCost: 1100, cps: 8, icon: <Code className="w-8 h-8" />, desc: 'Writes code to generate coins.' },
  { id: 'startup', name: 'Startup Office', baseCost: 12000, cps: 47, icon: <Building2 className="w-8 h-8" />, desc: 'A team generating massive value.' },
  { id: 'empire', name: 'Tech Empire', baseCost: 130000, cps: 260, icon: <Globe className="w-8 h-8" />, desc: 'Global monopoly.' },
  { id: 'ai', name: 'AI Supercomputer', baseCost: 1400000, cps: 1400, icon: <BrainCircuit className="w-8 h-8" />, desc: 'The singularity generates coins.' },
];

export default function IdleClickerPage() {
  const [gameState, setGameState] = useState({
    coins: 0,
    totalClicks: 0,
    owned: {} as Record<string, number>
  });
  
  const [clicks, setClicks] = useState<{ id: number, x: number, y: number, val: number | string, isGift?: boolean }[]>([]);
  const [gifts, setGifts] = useState<{ id: number, top: string, left: string }[]>([]);
  const [customImage, setCustomImage] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Math Helpers
  const getCost = (baseCost: number, count: number) => Math.ceil(baseCost * Math.pow(1.15, count));
  
  const cps = BUILDINGS.reduce((acc, b) => {
    return acc + (b.cps * (gameState.owned[b.id] || 0));
  }, 0);

  const clickPower = 1 + (gameState.owned['cursor'] || 0) * 0.1;

  // Load state
  useEffect(() => {
    const saved = localStorage.getItem("kaizer_capitalist_save_v2");
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setGameState({
          coins: data.coins || 0,
          totalClicks: data.totalClicks || 0,
          owned: data.owned || {}
        });
      } catch (e) {}
    }
    const savedImg = localStorage.getItem("kaizer_capitalist_custom_image");
    if (savedImg) {
      setCustomImage(savedImg);
    }
    setLoaded(true);
  }, []);

  // Save state every 10s
  useEffect(() => {
    if (!loaded) return;
    const interval = setInterval(() => {
      localStorage.setItem("kaizer_capitalist_save_v2", JSON.stringify(gameState));
    }, 10000);
    return () => clearInterval(interval);
  }, [gameState, loaded]);

  // Game Loop (10 ticks a second)
  useEffect(() => {
    if (!loaded || cps === 0) return;
    const interval = setInterval(() => {
      setGameState(prev => ({ ...prev, coins: prev.coins + (cps / 10) }));
    }, 100);
    return () => clearInterval(interval);
  }, [cps, loaded]);

  // Gift Box Spawner Loop
  useEffect(() => {
    if (!loaded) return;
    const interval = setInterval(() => {
      // 25% chance to spawn a gift box every 45 seconds
      if (Math.random() < 0.25) {
        setGifts(prev => {
          if (prev.length >= 1) return prev; // Max 1 gift at a time
          const newGiftId = Date.now();
          
          // Auto-remove gift after 10 seconds if not clicked
          setTimeout(() => {
             setGifts(current => current.filter(g => g.id !== newGiftId));
          }, 10000);

          return [...prev, {
            id: newGiftId,
            top: `${15 + Math.random() * 60}%`, // Stay within safe bounds
            left: `${15 + Math.random() * 60}%`
          }];
        });
      }
    }, 45000); // Check every 45 seconds
    return () => clearInterval(interval);
  }, [loaded]);

  const handleCoinClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setGameState(prev => ({
      ...prev,
      coins: prev.coins + clickPower,
      totalClicks: prev.totalClicks + 1
    }));
    
    const newClick = { id: Date.now() + Math.random(), x, y, val: clickPower };
    setClicks(prev => [...prev, newClick]);
    
    setTimeout(() => {
      setClicks(prev => prev.filter(c => c.id !== newClick.id));
    }, 1000);
  };

  const buyBuilding = (id: string) => {
    setGameState(prev => {
      const b = BUILDINGS.find(x => x.id === id)!;
      const count = prev.owned[id] || 0;
      const cost = getCost(b.baseCost, count);
      
      if (prev.coins >= cost) {
        return {
          ...prev,
          coins: prev.coins - cost,
          owned: { ...prev.owned, [id]: count + 1 }
        };
      }
      return prev;
    });
  };

  const handleGiftClick = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Formula: 2 minutes of current CPS or a flat 100 coins minimum
    const bonus = Math.floor(Math.max(cps * 120, 100));
    
    setGameState(prev => ({
      ...prev,
      coins: prev.coins + bonus
    }));
    
    setGifts(prev => prev.filter(g => g.id !== id));

    // Spawn special floating text exactly where they clicked
    const rect = e.currentTarget.parentElement?.getBoundingClientRect();
    const x = rect ? e.clientX - rect.left : 100;
    const y = rect ? e.clientY - rect.top : 100;

    const newClick = { id: Date.now() + Math.random(), x, y, val: `+${bonus.toLocaleString()}`, isGift: true };
    setClicks(prev => [...prev, newClick]);
    
    setTimeout(() => {
      setClicks(prev => prev.filter(c => c.id !== newClick.id));
    }, 2000);
  };

  const resetGame = () => {
    if (window.confirm("Are you sure you want to reset your entire empire? This cannot be undone!")) {
      setGameState({ coins: 0, totalClicks: 0, owned: {} });
      localStorage.removeItem("kaizer_capitalist_save_v2");
      setGifts([]);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setCustomImage(base64);
      localStorage.setItem("kaizer_capitalist_custom_image", base64);
    };
    reader.readAsDataURL(file);
  };

  const clearCustomImage = () => {
    setCustomImage(null);
    localStorage.removeItem("kaizer_capitalist_custom_image");
  };

  // Determine Level for visual progression
  let levelClass = "bg-[#fbf8f1] text-[#2c3e50]";
  let coinAura = "shadow-[0_0_40px_rgba(241,196,15,0.2)]";
  
  if (cps > 10000) {
    // Level 4
    levelClass = "bg-[#0b0c10] text-[#66fcf1]";
    coinAura = "shadow-[0_0_100px_rgba(102,252,241,0.8)] ring-8 ring-[#45a29e] ring-opacity-50";
  } else if (cps > 1000) {
    // Level 3
    levelClass = "bg-[#1a1a2e] text-[#e94560]";
    coinAura = "shadow-[0_0_80px_rgba(233,69,96,0.6)] ring-4 ring-[#e94560] ring-opacity-30";
  } else if (cps > 100) {
    // Level 2
    levelClass = "bg-[#2b2d42] text-[#edf2f4]";
    coinAura = "shadow-[0_0_60px_rgba(141,153,174,0.4)]";
  }

  if (!loaded) return null;

  return (
    <ToolLayout
      title="Idle Clicker (Kaizer Capitalist)"
      description="Click the coin to earn wealth. Buy upgrades, grab random gift boxes, and build your digital empire!"
      slug="idle-clicker"
      howToUse={[
        "Click the big Kaizer Coin: Start by manually clicking the central coin to generate your first funds.",
        "Buy Upgrades: Once you have enough coins, purchase buildings like Auto-Clickers or Server Racks from the right menu.",
        "Passive Income: Buildings generate Coins Per Second (CPS) automatically, even if you stop clicking. Keep the tab open to let it grow!",
        "Catch the Gift Boxes: Watch the screen closely! Glowing gift boxes will randomly appear. Click them fast for a massive coin bonus based on your current CPS!",
        "Level Up: As your CPS hits milestones (100, 1000, 10000), your empire evolves with new backgrounds and animations."
      ]}
      features={[
        "Flawless Math & Logic: Atomic state updates ensure your clicks and purchases never bug out, even when spamming clicks at warp speed.",
        "Dynamic Gift Boxes: The random gift boxes keep the game engaging and actively reward you with 2 minutes worth of CPS instantly.",
        "Visual Progression: The game background and UI react to your power level, transforming into a neon cyberpunk theme at max levels.",
        "Auto-Saving: Never lose progress. Your empire is safely stored in local storage.",
        "Framer Motion Physics: Beautiful floating click numbers that mimic the satisfying feel of premium games."
      ]}
      faqs={[
        {
          question: "How do I win?",
          answer: "In a true Idle Clicker, there is no end! The goal is to reach astronomical levels of wealth and unlock the final visual themes."
        },
        {
          question: "What do the glowing Gift Boxes do?",
          answer: "Gift boxes appear randomly. Clicking them instantly grants you a massive bonus equal to 120 seconds of your current passive income (CPS)."
        }
      ]}
    >
      <div className={`w-full min-h-[600px] flex flex-col md:flex-row rounded-3xl overflow-hidden transition-colors duration-1000 border-4 border-black/5 ${levelClass}`}>
        
        {/* Left Area: The Click Zone */}
        <div className="flex-1 flex flex-col items-center justify-center p-8 relative border-b md:border-b-0 md:border-r border-black/10 overflow-hidden">
           
           {/* Particle/Background Elements based on CPS */}
           {cps > 1000 && (
             <div className="absolute inset-0 pointer-events-none opacity-20 overflow-hidden">
                {Array.from({length: 20}).map((_, i) => (
                   <motion.div
                     key={`particle-${i}`}
                     className="absolute bg-current rounded-full"
                     initial={{ 
                       width: Math.random() * 6 + 2, 
                       height: Math.random() * 6 + 2,
                       x: Math.random() * 400, 
                       y: 600,
                       opacity: Math.random()
                     }}
                     animate={{ y: -100 }}
                     transition={{ duration: Math.random() * 10 + 5, repeat: Infinity, ease: "linear" }}
                   />
                ))}
             </div>
           )}

           <div className="text-center mb-10 z-10">
              <h2 className="text-5xl font-extrabold tracking-tight mb-2 drop-shadow-sm">
                {gameState.coins > 10000 
                  ? Math.floor(gameState.coins).toLocaleString() 
                  : gameState.coins.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
                } <span className="text-2xl opacity-80">Coins</span>
              </h2>
              <div className="text-xl font-medium opacity-80 bg-black/10 px-4 py-1.5 rounded-full inline-block backdrop-blur-sm">
                 {cps.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} per second
              </div>
           </div>

           <div className="relative z-10 flex flex-col items-center">
             <motion.button
               whileTap={{ scale: 0.92 }}
               whileHover={{ scale: 1.05 }}
               onClick={handleCoinClick}
               className={`relative w-48 h-48 md:w-64 md:h-64 rounded-full bg-gradient-to-br from-[#f1c40f] to-[#f39c12] border-8 border-[#d35400] flex items-center justify-center text-8xl focus:outline-none transition-shadow duration-500 overflow-hidden ${coinAura}`}
             >
               {customImage ? (
                 <img src={customImage} alt="Custom Character" className="w-full h-full object-cover pointer-events-none" />
               ) : (
                 <div className="w-[85%] h-[85%] rounded-full border-4 border-[#f1c40f] border-opacity-50 flex items-center justify-center bg-white/10 text-[#d35400] font-black drop-shadow-md">
                   K
                 </div>
               )}
             </motion.button>
             
             {/* Customization Controls */}
             <div className="mt-6 flex flex-col items-center gap-2">
               <label className="cursor-pointer text-sm font-medium opacity-70 hover:opacity-100 transition-opacity flex items-center gap-2 bg-black/5 px-3 py-1.5 rounded-full backdrop-blur-md">
                 <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                 Upload Custom Character
                 <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
               </label>
               {customImage && (
                 <button onClick={clearCustomImage} className="text-xs text-red-400 opacity-80 hover:opacity-100 transition-opacity">
                   Remove Custom Image
                 </button>
               )}
             </div>

             {/* Floating Click Numbers */}
             <AnimatePresence>
               {clicks.map(click => (
                 <motion.div
                   key={click.id}
                   initial={{ opacity: 1, y: click.y - 20, x: click.x, scale: click.isGift ? 1.5 : 1 }}
                   animate={{ opacity: 0, y: click.y - (click.isGift ? 200 : 150) }}
                   exit={{ opacity: 0 }}
                   transition={{ duration: click.isGift ? 1.5 : 1, ease: "easeOut" }}
                   className={`absolute font-black drop-shadow-lg pointer-events-none select-none z-50 ${click.isGift ? 'text-4xl text-yellow-400' : 'text-2xl text-current'}`}
                 >
                   {click.isGift ? '' : '+'}{typeof click.val === 'number' && click.val % 1 !== 0 ? click.val.toFixed(1) : click.val}
                 </motion.div>
               ))}
             </AnimatePresence>
           </div>
           
           <div className="mt-auto pt-10 w-full flex justify-between items-end opacity-60 text-sm font-medium z-10 px-4">
              <div>Total Clicks: {gameState.totalClicks.toLocaleString()}</div>
              <button 
                onClick={resetGame}
                className="text-red-500 hover:text-red-400 font-bold transition-colors uppercase tracking-widest text-xs"
              >
                Reset Empire
              </button>
           </div>

           {/* Gift Boxes */}
           <AnimatePresence>
             {gifts.map(gift => (
                <motion.button
                  key={gift.id}
                  initial={{ opacity: 0, scale: 0.5, y: -20 }}
                  animate={{ opacity: 1, scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                  exit={{ opacity: 0, scale: 0 }}
                  transition={{ duration: 1.5, repeat: Infinity, repeatType: "reverse" }}
                  onClick={(e) => handleGiftClick(gift.id, e)}
                  style={{ top: gift.top, left: gift.left }}
                  className="absolute z-40 text-5xl filter drop-shadow-2xl cursor-pointer hover:scale-125 transition-transform text-yellow-400"
                >
                  <Gift size={48} />
                  <div className="absolute inset-0 bg-yellow-400 rounded-full animate-ping opacity-30"></div>
                </motion.button>
             ))}
           </AnimatePresence>

        </div>

        {/* Right Area: The Shop */}
        <div className="w-full md:w-[350px] lg:w-[400px] h-[600px] overflow-y-auto bg-black/5 backdrop-blur-sm p-4 relative z-20">
           <h3 className="text-2xl font-bold mb-4 px-2 opacity-90">Upgrades</h3>
           
           <div className="flex flex-col gap-3">
             {BUILDINGS.map(b => {
                const count = gameState.owned[b.id] || 0;
                const cost = getCost(b.baseCost, count);
                const canAfford = gameState.coins >= cost;
                
                return (
                  <button
                    key={b.id}
                    onClick={() => buyBuilding(b.id)}
                    disabled={!canAfford}
                    className={`w-full flex items-center p-3 rounded-2xl transition-all duration-200 text-left border-2 
                      ${canAfford ? 'bg-white/10 hover:bg-white/20 border-white/20 cursor-pointer shadow-sm hover:scale-[1.02]' : 'bg-black/10 border-transparent opacity-50 cursor-not-allowed grayscale'}`}
                  >
                     <div className="text-4xl mr-4 drop-shadow-md">
                       {b.icon}
                     </div>
                     <div className="flex-1">
                        <div className="flex justify-between items-center mb-0.5">
                           <span className="font-bold text-lg leading-tight">{b.name}</span>
                           <span className="font-black text-2xl opacity-50">{count}</span>
                        </div>
                        <div className={`font-bold text-sm ${canAfford ? 'text-green-500' : 'text-red-400'}`}>
                           {cost.toLocaleString()} Coins
                        </div>
                        <div className="text-xs opacity-70 mt-1">
                           +{b.cps} CPS
                        </div>
                     </div>
                  </button>
                )
             })}
           </div>
        </div>
      </div>
    </ToolLayout>
  );
}
