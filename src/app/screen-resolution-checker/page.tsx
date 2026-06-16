"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function ScreenResolutionCheckerPage() {
  const [screenData, setScreenData] = useState({
    screenWidth: 0,
    screenHeight: 0,
    viewportWidth: 0,
    viewportHeight: 0,
    pixelRatio: 0,
    colorDepth: 0,
    orientation: ""
  });

  const updateScreenData = () => {
    if (typeof window !== 'undefined') {
      setScreenData({
        screenWidth: window.screen.width,
        screenHeight: window.screen.height,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        pixelRatio: window.devicePixelRatio || 1,
        colorDepth: window.screen.colorDepth,
        orientation: window.innerWidth > window.innerHeight ? "Landscape" : "Portrait"
      });
    }
  };

  useEffect(() => {
    // Initial fetch
    updateScreenData();

    // Listen for resize
    window.addEventListener("resize", updateScreenData);
    
    return () => {
      window.removeEventListener("resize", updateScreenData);
    };
  }, []);

  return (
    <ToolLayout
      title="Screen Resolution Checker"
      description="Instantly detect your exact screen resolution, browser viewport dimensions, pixel density ratio, and color depth in real-time."
      slug="screen-resolution-checker"
      howToUse={[
        "Step 1: Just open this page! Your screen details are detected automatically.",
        "Step 2: Resize your browser window to see the Viewport dimensions update in real-time.",
        "Step 3: View your device's physical screen resolution on the monitor graphic.",
        "Step 4: Check advanced stats like Pixel Density Ratio and Color Depth.",
        "Step 5: Use this data for web development, design QA, or troubleshooting display issues."
      ]}
      features={[
        "Real-Time Detection: Instantly updates viewport dimensions as you resize your browser.",
        "Device Pixel Ratio: Reveals if you are using a high-density Retina or 4K display.",
        "Color Depth Analysis: Shows how many bits your device uses to display colors.",
        "Visual Monitor Graphic: A beautiful representation of your current display state.",
        "100% Client-Side Private: All hardware detection runs locally in your browser. Nothing is sent to a server."
      ]}
      faqs={[
        {
          question: "What is the difference between Screen Resolution and Viewport Size?",
          answer: "Screen Resolution is the total physical pixel size of your actual monitor (e.g., 1920x1080). Viewport Size is the usable space inside your current browser window, which changes depending on if you are full screen or have sidebars open."
        },
        {
          question: "What does Device Pixel Ratio mean?",
          answer: "A ratio of 1 means 1 CSS pixel equals 1 hardware pixel. A ratio of 2 or 3 (common on Apple Retina displays and modern smartphones) means your screen crams 2 or 3 hardware pixels into the space of 1 CSS pixel to make text and images look incredibly sharp."
        },
        {
          question: "Why do I need to know my color depth?",
          answer: "Color depth indicates how many colors your screen can display. Most modern screens use 24-bit or 32-bit color, which allows for millions of colors, ensuring smooth gradients and accurate photo reproduction."
        }
      ]}
    >
      <div className="flex flex-col gap-10 max-w-5xl mx-auto w-full items-center">
        
        {/* Main Display Graphic */}
        <div className="w-full bg-card p-8 sm:p-16 rounded-[40px] border border-border shadow-lg flex flex-col items-center justify-center relative overflow-hidden">
           
           {/* Background Grid */}
           <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

           {/* Animated Monitor Outline */}
           <div className="relative w-full max-w-2xl aspect-video border-8 border-foreground rounded-3xl p-2 bg-surface shadow-2xl flex flex-col items-center justify-center animate-in zoom-in-95 duration-700">
              {/* Screen Content */}
              <div className="w-full h-full bg-[#0ea5e9]/10 border border-[#0ea5e9]/30 rounded-xl flex flex-col items-center justify-center relative overflow-hidden group">
                 
                 {/* Scanning Line Effect */}
                 <div className="absolute top-0 inset-x-0 h-1 bg-[#0ea5e9]/30 opacity-0 group-hover:opacity-100 group-hover:animate-[scan_2s_linear_infinite] shadow-[0_0_20px_#0ea5e9]"></div>
                 
                 <span className="text-xs font-black uppercase tracking-widest text-[#0ea5e9] mb-2 opacity-80">Your Physical Resolution</span>
                 <h2 className="text-5xl sm:text-7xl font-black text-[#0ea5e9] tracking-tight drop-shadow-md">
                    {screenData.screenWidth || "..."} <span className="text-3xl sm:text-5xl opacity-50 mx-1">×</span> {screenData.screenHeight || "..."}
                 </h2>
                 <span className="mt-4 px-4 py-1 bg-[#0ea5e9]/20 text-[#0ea5e9] text-[10px] font-black uppercase tracking-widest rounded-full border border-[#0ea5e9]/30">
                    {screenData.orientation} Display
                 </span>

              </div>

              {/* Monitor Stand */}
              <div className="absolute -bottom-[40px] w-32 h-8 bg-foreground rounded-b-xl border-t-2 border-foreground/50"></div>
              <div className="absolute -bottom-[56px] w-48 h-4 bg-foreground rounded-full shadow-xl"></div>
           </div>
        </div>

        {/* Detailed Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full mt-12">
           
           {/* Viewport Width */}
           <div className="bg-card border border-border p-6 rounded-3xl shadow-sm flex flex-col gap-2 relative overflow-hidden group hover:border-primary transition-colors">
              <div className="absolute -right-6 -top-6 opacity-5 group-hover:opacity-10 transition-opacity">
                 <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="8" x2="16" y1="12" y2="12"/></svg>
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                 <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/></svg>
                 Browser Viewport
              </span>
              <span className="text-3xl font-black text-foreground">
                 {screenData.viewportWidth} <span className="text-lg opacity-50 mx-1">×</span> {screenData.viewportHeight}
              </span>
              <span className="text-xs font-bold text-muted-foreground mt-2">Usable window size</span>
           </div>

           {/* Pixel Ratio */}
           <div className="bg-card border border-border p-6 rounded-3xl shadow-sm flex flex-col gap-2 relative overflow-hidden group hover:border-success transition-colors">
              <div className="absolute -right-6 -top-6 opacity-5 group-hover:opacity-10 transition-opacity">
                 <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="m16 10-4 4-4-4"/></svg>
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                 <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-success"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                 Pixel Ratio (Density)
              </span>
              <span className="text-3xl font-black text-foreground">
                 {screenData.pixelRatio}<span className="text-lg opacity-50 ml-1">x</span>
              </span>
              <span className="text-xs font-bold text-muted-foreground mt-2">
                 {screenData.pixelRatio > 1 ? "High-Density (Retina) Display" : "Standard Density Display"}
              </span>
           </div>

           {/* Color Depth */}
           <div className="bg-card border border-border p-6 rounded-3xl shadow-sm flex flex-col gap-2 relative overflow-hidden group hover:border-[#a855f7] transition-colors">
              <div className="absolute -right-6 -top-6 opacity-5 group-hover:opacity-10 transition-opacity">
                 <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                 <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-[#a855f7]"><path d="M12 22a10 10 0 1 1 0-20c2.8 0 5.4 1 7.4 2.8l-1.4 1.4A8 8 0 1 0 12 20v2z"/></svg>
                 Color Depth
              </span>
              <span className="text-3xl font-black text-foreground">
                 {screenData.colorDepth}-Bit
              </span>
              <span className="text-xs font-bold text-muted-foreground mt-2">
                 {screenData.colorDepth >= 24 ? "True Color (Millions)" : "Standard Color"}
              </span>
           </div>

           {/* Screen Diagonal Approx */}
           <div className="bg-card border border-border p-6 rounded-3xl shadow-sm flex flex-col gap-2 relative overflow-hidden group hover:border-[#f59e0b] transition-colors">
              <div className="absolute -right-6 -top-6 opacity-5 group-hover:opacity-10 transition-opacity">
                 <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" x2="21" y1="10" y2="3"/><line x1="3" x2="10" y1="21" y2="14"/></svg>
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                 <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-[#f59e0b]"><path d="M3 21 21 3"/><path d="M3 3h18v18H3z"/></svg>
                 Aspect Ratio
              </span>
              <span className="text-3xl font-black text-foreground">
                 {screenData.screenWidth > 0 ? (screenData.screenWidth / screenData.screenHeight).toFixed(2) : "..."}:1
              </span>
              <span className="text-xs font-bold text-muted-foreground mt-2">
                 {(screenData.screenWidth / screenData.screenHeight) > 1.7 ? "Widescreen Format" : "Standard Format"}
              </span>
           </div>

        </div>

      </div>
    </ToolLayout>
  );
}
