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
      <div className="flex flex-col gap-10 max-w-5xl mx-auto w-full items-center">
        
        {/* Invisible 1-inch div to calculate raw CSS PPI */}
        <div ref={inchRef} style={{ width: '1in', position: 'absolute', visibility: 'hidden', pointerEvents: 'none' }}></div>

        {/* Top Display */}
        <div className="w-full bg-card p-8 sm:p-12 rounded-[40px] border border-border shadow-lg flex flex-col items-center justify-center text-center">
           
           <h2 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-4">Estimated Monitor Size</h2>
           <div className="flex items-baseline gap-2 mb-2">
              <span className="text-6xl sm:text-8xl font-black text-primary tracking-tighter drop-shadow-sm">
                 {screenW ? diagonalInches.toFixed(1) : "..."}
              </span>
              <span className="text-3xl font-black text-muted-foreground">inches</span>
           </div>
           <p className="text-lg font-bold text-foreground mb-8">
              ({screenW ? diagonalCM.toFixed(1) : "..."} cm)
           </p>

           <div className="grid grid-cols-2 gap-4 w-full max-w-md">
              <div className="bg-surface p-4 border border-border rounded-2xl flex flex-col items-center">
                 <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Physical Width</span>
                 <span className="text-xl font-black text-foreground">{screenW ? widthInches.toFixed(1) : "..."}"</span>
              </div>
              <div className="bg-surface p-4 border border-border rounded-2xl flex flex-col items-center">
                 <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Physical Height</span>
                 <span className="text-xl font-black text-foreground">{screenH ? heightInches.toFixed(1) : "..."}"</span>
              </div>
           </div>

           {customPPI ? (
              <div className="mt-8 inline-flex items-center gap-2 px-6 py-2 bg-success/10 text-success rounded-full border border-success/20 text-xs font-black uppercase tracking-widest">
                 <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                 Manually Calibrated ({Math.round(customPPI)} PPI)
              </div>
           ) : (
              <div className="mt-8 inline-flex items-center gap-2 px-6 py-2 bg-muted text-muted-foreground rounded-full border border-border text-xs font-black uppercase tracking-widest">
                 <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 16 12 12 12 8"/></svg>
                 Auto-Detected ({Math.round(detectedPPI)} PPI)
              </div>
           )}

        </div>

        {/* Calibration Section */}
        <div className="w-full max-w-3xl bg-surface border-2 border-border border-dashed p-8 sm:p-10 rounded-[40px] flex flex-col items-center text-center">
           {!calibrationMode ? (
              <>
                 <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-6 text-primary">
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
                 </div>
                 <h3 className="text-2xl font-black text-foreground mb-3">Is the size inaccurate?</h3>
                 <p className="text-muted-foreground mb-8 max-w-lg">
                    Browser zooming and OS display scaling can cause the automatic math to be wrong. You can perfectly calibrate your screen by holding a standard Credit Card up to your monitor.
                 </p>
                 <button 
                    onClick={() => { setCalibrationMode(true); setSliderValue(detectedPPI * CREDIT_CARD_WIDTH_INCHES); }}
                    className="px-8 py-4 bg-primary text-primary-foreground font-black uppercase tracking-widest rounded-2xl hover:-translate-y-1 transition-transform shadow-[0_8px_0_0_rgba(0,0,0,0.2)]"
                 >
                    Start Calibration
                 </button>
              </>
           ) : (
              <div className="w-full flex flex-col items-center animate-in zoom-in-95 duration-300">
                 <h3 className="text-xl font-black text-foreground mb-2">Credit Card Calibration</h3>
                 <p className="text-sm font-bold text-muted-foreground mb-10 max-w-lg">
                    Hold a physical credit/debit card against your screen and adjust the slider until the blue box exactly matches your card's physical width.
                 </p>
                 
                 {/* The Calibration Box */}
                 <div 
                    className="bg-primary/20 border-4 border-primary rounded-xl mb-12 flex items-center justify-center transition-all shadow-[0_0_30px_rgba(var(--primary),0.2)]"
                    style={{ width: `${sliderValue}px`, height: `${sliderValue * 0.63}px` }} // Standard CC ratio
                 >
                    <span className="text-primary font-black uppercase tracking-widest text-xs opacity-50 rotate-[-15deg]">Your Card Here</span>
                 </div>

                 {/* Controls */}
                 <div className="w-full max-w-md flex flex-col gap-6">
                    <input 
                       type="range" 
                       min="100" 
                       max="800" 
                       step="1"
                       value={sliderValue}
                       onChange={handleCalibrationChange}
                       className="w-full accent-primary"
                    />
                    <div className="flex gap-4">
                       <button 
                          onClick={() => setCalibrationMode(false)}
                          className="flex-1 py-4 bg-foreground text-background font-black uppercase tracking-widest rounded-2xl hover:bg-foreground/90 transition-colors"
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
