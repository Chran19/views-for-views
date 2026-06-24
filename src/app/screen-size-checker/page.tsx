"use client";

import { useState, useEffect, useRef } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function ScreenSizeCheckerPage() {
  const inchRef = useRef<HTMLDivElement>(null);
  const [detectedPPI, setDetectedPPI] = useState(96); // Default standard
  const [customPPI, setCustomPPI] = useState<number | null>(null);
  
  const [screenW, setScreenW] = useState(0);
  const [screenH, setScreenH] = useState(0);

  const [calibrationMode, setCalibrationMode] = useState(false);
  const [sliderValue, setSliderValue] = useState(85.6); // width in mm
  
  // Standard Credit Card is 85.6mm wide
  const CREDIT_CARD_WIDTH_INCHES = 3.37;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setScreenW(window.screen.width);
      setScreenH(window.screen.height);
      
      // Auto-detect CSS PPI
      if (inchRef.current) {
         // getBoundingClientRect().width gives the exact pixel mapping
         const ppi = inchRef.current.getBoundingClientRect().width;
         setDetectedPPI(ppi);
      }
    }
  }, []);

  const activePPI = customPPI || detectedPPI;

  // Calculations
  const widthInches = screenW / activePPI;
  const heightInches = screenH / activePPI;
  const diagonalInches = Math.sqrt(Math.pow(widthInches, 2) + Math.pow(heightInches, 2));

  // CM
  const widthCM = widthInches * 2.54;
  const heightCM = heightInches * 2.54;
  const diagonalCM = diagonalInches * 2.54;

  const handleCalibrationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
     const value = parseFloat(e.target.value);
     setSliderValue(value);
     // If the physical card matches this slider width in pixels on screen,
     // then `value` pixels = 3.37 inches.
     // So PPI = value / 3.37
     setCustomPPI(value / CREDIT_CARD_WIDTH_INCHES);
  };

  const resetCalibration = () => {
     setCustomPPI(null);
     setCalibrationMode(false);
  };

  return (
    <ToolLayout
      title="Screen Size Checker"
      description="Calculate the physical dimensions of your monitor in inches and centimeters. Includes a smart calibration tool for perfect accuracy."
      slug="screen-size-checker"
      howToUse={[
        "Step 1: Open this page. Your browser's reported PPI (Pixels Per Inch) is instantly calculated.",
        "Step 2: View your automatic estimated screen size (diagonal inches).",
        "Step 3: For 100% precision, click 'Calibrate using a Credit Card'.",
        "Step 4: Hold a physical credit card up to your screen and adjust the slider until it perfectly matches.",
        "Step 5: View your exact, true-to-life physical monitor size!"
      ]}
      features={[
        "Automatic PPI Detection: Uses CSS hardware mapping to estimate your pixel density.",
        "Physical Dimension Calculator: Calculates exact Width, Height, and Diagonal in Inches & CM.",
        "Smart Calibration Mode: Override OS-level scaling errors by using a physical object (Credit Card).",
        "Pythagorean Engine: Uses exact geometric math to calculate your monitor's true diagonal size.",
        "Zero Installation: Completely client-side tool. Safe, secure, and instantaneous."
      ]}
      faqs={[
        {
          question: "Why is the automatic size sometimes wrong?",
          answer: "Modern operating systems (like Windows and macOS) often use 'Display Scaling' (e.g., zooming to 150%) so text isn't too tiny on 4K monitors. This tricks the browser into reporting incorrect physical pixels. That's why we built the Credit Card Calibration tool!"
        },
        {
          question: "Is it safe to put a credit card near my screen?",
          answer: "Yes, modern LCD, LED, and OLED screens are perfectly safe. Just hold it gently against the glass without pressing hard, and never type your card numbers into the website."
        },
        {
          question: "How do you calculate the diagonal size?",
          answer: "We take your screen's pixel width and height, divide them by your calibrated PPI to get the physical width and height, and then use the Pythagorean Theorem (A² + B² = C²) to find the hypotenuse (diagonal)."
        }
      ]}
    >
      <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto w-full items-stretch">
        
        {/* Invisible 1-inch div to calculate raw CSS PPI */}
        <div ref={inchRef} style={{ width: '1in', position: 'absolute', visibility: 'hidden', pointerEvents: 'none' }}></div>

        {/* Left Section: Display */}
        <div className="w-full bg-card p-8 sm:p-12 rounded-[40px] border border-border shadow-lg flex flex-col items-center justify-center text-center h-full">
           
           <h2 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-4">Estimated Monitor Size</h2>
           <div className="flex items-baseline gap-2 mb-2">
              <span className="text-7xl sm:text-8xl lg:text-9xl font-black text-[#0ea5e9] tracking-tighter drop-shadow-sm">
                 {screenW ? diagonalInches.toFixed(1) : "..."}
              </span>
              <span className="text-2xl sm:text-3xl font-black text-muted-foreground">inches</span>
           </div>
           <p className="text-xl font-bold text-foreground mb-10 opacity-80">
              ({screenW ? diagonalCM.toFixed(1) : "..."} cm)
           </p>

           <div className="grid grid-cols-2 gap-4 w-full max-w-sm mb-auto">
              <div className="bg-surface p-5 border border-border rounded-3xl flex flex-col items-center shadow-sm">
                 <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-[#0ea5e9]"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/></svg>
                    Physical Width
                 </span>
                 <span className="text-2xl font-black text-foreground">{screenW ? widthInches.toFixed(1) : "..."}"</span>
              </div>
              <div className="bg-surface p-5 border border-border rounded-3xl flex flex-col items-center shadow-sm">
                 <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-[#0ea5e9]"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/></svg>
                    Physical Height
                 </span>
                 <span className="text-2xl font-black text-foreground">{screenH ? heightInches.toFixed(1) : "..."}"</span>
              </div>
           </div>

           {customPPI ? (
              <div className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-success/10 text-success rounded-full border border-success/20 text-xs font-black uppercase tracking-widest w-full justify-center">
                 <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                 Manually Calibrated ({Math.round(customPPI)} PPI)
              </div>
           ) : (
              <div className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-muted text-muted-foreground rounded-full border border-border text-xs font-black uppercase tracking-widest w-full justify-center">
                 <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 16 12 12 12 8"/></svg>
                 Auto-Detected ({Math.round(detectedPPI)} PPI)
              </div>
           )}

        </div>

        {/* Right Section: Calibration */}
        <div className="w-full bg-surface border-2 border-border border-dashed p-8 sm:p-12 rounded-[40px] flex flex-col items-center text-center justify-center h-full">
           {!calibrationMode ? (
              <div className="flex flex-col items-center max-w-sm">
                 <div className="w-20 h-20 bg-[#0ea5e9]/10 rounded-full flex items-center justify-center mb-8 text-[#0ea5e9] ring-8 ring-[#0ea5e9]/10">
                    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
                 </div>
                 <h3 className="text-3xl font-black text-foreground mb-4">Size inaccurate?</h3>
                 <p className="text-muted-foreground mb-10 leading-relaxed">
                    Browser zooming and OS display scaling can cause the automatic math to be wrong. You can perfectly calibrate your screen by holding a standard Credit Card up to your monitor.
                 </p>
                 <button 
                    onClick={() => { setCalibrationMode(true); setSliderValue(detectedPPI * CREDIT_CARD_WIDTH_INCHES); }}
                    className="w-full py-5 bg-[#0ea5e9] text-white font-black uppercase tracking-widest rounded-2xl hover:-translate-y-1 transition-transform shadow-[0_8px_0_0_rgba(0,0,0,0.2)] hover:shadow-[0_12px_0_0_rgba(0,0,0,0.2)] active:translate-y-1 active:shadow-none"
                 >
                    Start Calibration
                 </button>
              </div>
           ) : (
              <div className="w-full flex flex-col items-center animate-in zoom-in duration-300">
                 <h3 className="text-2xl font-black text-foreground mb-3">Credit Card Calibration</h3>
                 <p className="text-sm font-bold text-muted-foreground mb-10 max-w-sm">
                    Hold a physical credit/debit card against your screen and adjust the slider until the blue box exactly matches your card's physical width.
                 </p>
                 
                 {/* The Calibration Box Wrapper */}
                 <div 
                    className="relative w-full mb-12 flex items-center justify-center transition-all duration-300"
                    style={{ minHeight: `${Math.max(sliderValue * 0.63, 192)}px` }}
                 >
                    <div 
                       className="absolute bg-[#0ea5e9]/20 border-4 border-[#0ea5e9] rounded-xl flex items-center justify-center transition-all shadow-[0_0_30px_rgba(14,165,233,0.2)] z-20 pointer-events-none"
                       style={{ width: `${sliderValue}px`, height: `${sliderValue * 0.63}px` }} // Standard CC ratio
                    >
                       <span className="text-[#0ea5e9] font-black uppercase tracking-widest text-[10px] opacity-60 rotate-[-15deg]">Your Card Here</span>
                    </div>
                 </div>

                 {/* Controls */}
                 <div className="w-full max-w-sm flex flex-col gap-8 mt-auto z-10">
                    <div className="flex flex-col gap-2">
                       <div className="flex justify-between text-xs font-bold text-muted-foreground px-1">
                          <span>Smaller</span>
                          <span>Larger</span>
                       </div>
                       <input 
                          type="range" 
                          min="100" 
                          max="800" 
                          step="1"
                          value={sliderValue}
                          onChange={handleCalibrationChange}
                          className="w-full h-2 bg-muted rounded-full appearance-none outline-none"
                          style={{ accentColor: '#0ea5e9' }}
                       />
                    </div>
                    <div className="flex gap-4">
                       <button 
                          onClick={() => setCalibrationMode(false)}
                          className="flex-1 py-4 bg-foreground text-background font-black uppercase tracking-widest rounded-2xl hover:bg-foreground/90 transition-colors shadow-md"
                       >
                          Done
                       </button>
                       <button 
                          onClick={resetCalibration}
                          className="px-6 py-4 bg-muted text-muted-foreground font-black uppercase tracking-widest rounded-2xl hover:bg-muted-hover transition-colors"
                       >
                          Reset
                       </button>
                    </div>
                 </div>
              </div>
           )}
        </div>

      </div>
    </ToolLayout>
  );
}
