"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import ToolLayout from "@/components/ToolLayout";

type RulerUnit = "cm" | "inch";
type Orientation = "horizontal" | "vertical";
type Theme = "yellow" | "wood" | "metal" | "blueprint";

export default function OnlineRulerPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [unit, setUnit] = useState<RulerUnit>("cm");
  const [orientation, setOrientation] = useState<Orientation>("horizontal");
  const [theme, setTheme] = useState<Theme>("yellow");
  const [ppi, setPpi] = useState(96);
  const [calibratingMode, setCalibratingMode] = useState<"none" | "card" | "diagonal">("none");
  const [calibrationSize, setCalibrationSize] = useState(85.6); // Credit card width in mm
  const [diagonalSize, setDiagonalSize] = useState<string>("15.6");
  
  const [physicalWidthCm, setPhysicalWidthCm] = useState(0);
  const [physicalWidthInch, setPhysicalWidthInch] = useState(0);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDraggable, setIsDraggable] = useState(false);
  
  // Dragging Refs
  const positionRef = useRef({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });

  // Measurement tool state
  const [measureStart, setMeasureStart] = useState<number | null>(null);
  const [measureEnd, setMeasureEnd] = useState<number | null>(null);

  // Initialize PPI from localStorage or defaults
  useEffect(() => {
    const savedPpi = localStorage.getItem("ruler-ppi");
    if (savedPpi && !isNaN(Number(savedPpi))) {
      setPpi(Number(savedPpi));
    } else {
      const dpr = window.devicePixelRatio || 1;
      setPpi(96 * dpr);
      if (!localStorage.getItem("ruler-calibrated")) {
        setCalibratingMode("card");
      }
    }
    
    const savedTheme = localStorage.getItem("ruler-theme");
    if (savedTheme) setTheme(savedTheme as Theme);
  }, []);

  // Save PPI to localStorage
  useEffect(() => {
    localStorage.setItem("ruler-ppi", ppi.toString());
  }, [ppi]);

  // Save Theme
  useEffect(() => {
     localStorage.setItem("ruler-theme", theme);
  }, [theme]);

  const calculatePpiFromDiagonal = (diagonalInches: number) => {
    if (!window.screen) return;
    const w = window.screen.width * (window.devicePixelRatio || 1);
    const h = window.screen.height * (window.devicePixelRatio || 1);
    const diagonalPixels = Math.sqrt(w * w + h * h);
    const newPpi = diagonalPixels / diagonalInches;
    setPpi(newPpi);
    setCalibratingMode("none");
    localStorage.setItem("ruler-calibrated", "true");
  };

  const drawRuler = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isFloating = isFullscreen || isDraggable;
    const cw = isFullscreen ? window.innerWidth : (containerRef.current?.clientWidth || 800);
    const ch = 140; // slightly thicker

    const dpr = window.devicePixelRatio || 1;
    
    if (orientation === "horizontal") {
      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;
    } else {
      const vw = 140;
      const vh = isFullscreen ? window.innerHeight : Math.max(600, containerRef.current?.clientHeight || 600);
      canvas.width = vw * dpr;
      canvas.height = vh * dpr;
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
    }

    ctx.resetTransform();
    ctx.scale(dpr, dpr);

    const len = orientation === "horizontal" ? parseFloat(canvas.style.width) : parseFloat(canvas.style.height);
    const depth = orientation === "horizontal" ? parseFloat(canvas.style.height) : parseFloat(canvas.style.width);

    const lenInches = len / ppi;
    const lenCm = lenInches * 2.54;
    setPhysicalWidthInch(lenInches);
    setPhysicalWidthCm(lenCm);

    // Theme logic
    let bgColor, lineColor, measureColor, zeroColor, textFill;
    if (theme === "yellow") {
       bgColor = "#facc15"; lineColor = "#422006"; measureColor = "#ef4444"; zeroColor = "#ef4444"; textFill = "#422006";
    } else if (theme === "wood") {
       bgColor = "#d97706"; lineColor = "#271c19"; measureColor = "#3b82f6"; zeroColor = "#271c19"; textFill = "#271c19";
    } else if (theme === "metal") {
       bgColor = "#94a3b8"; lineColor = "#0f172a"; measureColor = "#dc2626"; zeroColor = "#0f172a"; textFill = "#0f172a";
    } else { // blueprint
       bgColor = "#1e3a8a"; lineColor = "#93c5fd"; measureColor = "#fbbf24"; zeroColor = "#93c5fd"; textFill = "#93c5fd";
    }

    // Clear background
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, orientation === "horizontal" ? len : depth, orientation === "horizontal" ? depth : len);

    // Draw grid if blueprint
    if (theme === "blueprint") {
       ctx.strokeStyle = "#1e40af";
       ctx.lineWidth = 1;
       const step = ppi / 4;
       ctx.beginPath();
       for(let i=0; i<len; i+=step) {
          if (orientation === "horizontal") { ctx.moveTo(i,0); ctx.lineTo(i,depth); }
          else { ctx.moveTo(0,i); ctx.lineTo(depth,i); }
       }
       for(let i=0; i<depth; i+=step) {
          if (orientation === "horizontal") { ctx.moveTo(0,i); ctx.lineTo(len,i); }
          else { ctx.moveTo(i,0); ctx.lineTo(i,len); }
       }
       ctx.stroke();
    }

    let pixelsPerUnit: number;
    let minorDivisions: number;
    let unitLabel: string;

    if (unit === "cm") {
      pixelsPerUnit = ppi / 2.54;
      minorDivisions = 10;
      unitLabel = "cm / mm";
    } else {
      pixelsPerUnit = ppi;
      minorDivisions = 16;
      unitLabel = "inch";
    }

    const totalUnits = Math.ceil(len / pixelsPerUnit) + 1;

    // Draw main edge line
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (orientation === "horizontal") { ctx.moveTo(0, 1); ctx.lineTo(len, 1); } 
    else { ctx.moveTo(1, 0); ctx.lineTo(1, len); }
    ctx.stroke();

    // Draw markings
    for (let i = 0; i <= totalUnits; i++) {
      for (let j = 0; j < minorDivisions; j++) {
        const p = i * pixelsPerUnit + (j * pixelsPerUnit) / minorDivisions;
        if (p > len) break;

        let tickLen: number; let tickWidth: number;
        if (j === 0) { tickLen = 45; tickWidth = 2.5; } 
        else if (j === minorDivisions / 2) { tickLen = 28; tickWidth = 2; } 
        else if (j % (minorDivisions / 4) === 0 && unit === "inch") { tickLen = 18; tickWidth = 1.5; } 
        else { tickLen = 12; tickWidth = 1; }

        ctx.strokeStyle = lineColor;
        ctx.lineWidth = tickWidth;
        ctx.beginPath();
        if (orientation === "horizontal") { ctx.moveTo(p, 0); ctx.lineTo(p, tickLen); } 
        else { ctx.moveTo(0, p); ctx.lineTo(tickLen, p); }
        ctx.stroke();

        // Labels
        if (j === 0 && i > 0) {
          ctx.fillStyle = textFill;
          ctx.font = "bold 18px Inter, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          if (orientation === "horizontal") { ctx.fillText(`${i}`, p, tickLen + 16); } 
          else { ctx.fillText(`${i}`, tickLen + 16, p); }
        } else if (unit === "inch" && i > 0) {
          ctx.fillStyle = textFill;
          ctx.font = "11px Inter, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          if (j === 4) { if (orientation === "horizontal") ctx.fillText("¼", p, tickLen + 10); else ctx.fillText("¼", tickLen + 12, p); } 
          else if (j === 8) { if (orientation === "horizontal") ctx.fillText("½", p, tickLen + 10); else ctx.fillText("½", tickLen + 12, p); } 
          else if (j === 12) { if (orientation === "horizontal") ctx.fillText("¾", p, tickLen + 10); else ctx.fillText("¾", tickLen + 12, p); }
        }
      }
    }

    // Measurement Line
    if (measureStart !== null && measureEnd !== null) {
      ctx.fillStyle = measureColor + "44";
      ctx.strokeStyle = measureColor;
      ctx.lineWidth = 2;
      
      const startP = Math.min(measureStart, measureEnd);
      const endP = Math.max(measureStart, measureEnd);
      const mLen = endP - startP;
      
      if (orientation === "horizontal") {
        ctx.fillRect(startP, 0, mLen, depth);
        ctx.beginPath(); ctx.moveTo(startP, 0); ctx.lineTo(startP, depth); ctx.moveTo(endP, 0); ctx.lineTo(endP, depth); ctx.stroke();
      } else {
        ctx.fillRect(0, startP, depth, mLen);
        ctx.beginPath(); ctx.moveTo(0, startP); ctx.lineTo(depth, startP); ctx.moveTo(0, endP); ctx.lineTo(depth, endP); ctx.stroke();
      }

      const unitsVal = mLen / pixelsPerUnit;
      const text = `${unitsVal.toFixed(2)} ${unitLabel.split(" ")[0]}`;
      ctx.font = "bold 16px Inter, sans-serif";
      const bgWidth = ctx.measureText(text).width + 20;
      
      if (orientation === "horizontal") {
        const tx = startP + mLen / 2; const ty = depth / 2;
        ctx.fillStyle = measureColor; ctx.fillRect(tx - bgWidth/2, ty - 16, bgWidth, 32);
        ctx.fillStyle = "#ffffff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(text, tx, ty);
      } else {
        const tx = depth / 2; const ty = startP + mLen / 2;
        ctx.fillStyle = measureColor; ctx.fillRect(tx - bgWidth/2, ty - 16, bgWidth, 32);
        ctx.fillStyle = "#ffffff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(text, tx, ty);
      }
    }

  }, [unit, ppi, orientation, isFullscreen, isDraggable, measureStart, measureEnd, theme]);

  useEffect(() => {
    let timeoutId: any;
    const handleResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => { requestAnimationFrame(drawRuler); }, 50);
    };
    window.addEventListener("resize", handleResize);
    requestAnimationFrame(drawRuler);
    return () => { window.removeEventListener("resize", handleResize); clearTimeout(timeoutId); };
  }, [drawRuler]);

  // Calibration
  const handleCardCalibrate = () => {
    const el = document.getElementById("calibration-reference");
    if (!el) return;
    const renderedWidthPx = el.offsetWidth;
    const actualWidthInches = calibrationSize / 25.4;
    const newPpi = renderedWidthPx / actualWidthInches;
    setPpi(newPpi);
    setCalibratingMode("none");
    localStorage.setItem("ruler-calibrated", "true");
  };

  const handleDiagonalPreset = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setDiagonalSize(val);
    const diag = parseFloat(val);
    if (!isNaN(diag) && diag > 0) calculatePpiFromDiagonal(diag);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(err => console.warn(err));
      } else { alert("Full screen mode is not supported in this browser."); }
    } else {
      if (document.exitFullscreen) { document.exitFullscreen().then(() => setIsFullscreen(false)); }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    if (!isDraggable && containerRef.current) {
      containerRef.current.style.transform = '';
      positionRef.current = { x: 0, y: 0 };
    }
  }, [isDraggable]);

  const handlePointerDown = (e: React.PointerEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (isDraggable) {
      isDraggingRef.current = true;
      dragStartRef.current = { x: e.clientX - positionRef.current.x, y: e.clientY - positionRef.current.y };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    } else {
      const rect = canvas.getBoundingClientRect();
      const p = orientation === "horizontal" ? e.clientX - rect.left : e.clientY - rect.top;
      setMeasureStart(p); setMeasureEnd(p);
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isDraggable && isDraggingRef.current) {
      positionRef.current = { x: e.clientX - dragStartRef.current.x, y: e.clientY - dragStartRef.current.y };
      if (containerRef.current) { containerRef.current.style.transform = `translate(calc(-50% + ${positionRef.current.x}px), calc(-50% + ${positionRef.current.y}px))`; }
    } else if (!isDraggable && measureStart !== null) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const p = orientation === "horizontal" ? e.clientX - rect.left : e.clientY - rect.top;
      setMeasureEnd(p);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isDraggable) isDraggingRef.current = false;
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };

  return (
    <ToolLayout
      title="Advanced Online Ruler"
      description="Professional on-screen ruler for physical measurements and digital inspection. Includes exact monitor calibration, interactive measurement drawing, and multiple themes."
      slug="online-ruler"
      howToUse={[
        "Step 1: Click 'Calibrate' and use a physical Credit Card to perfectly sync the ruler to your display's pixel density.",
        "Step 2: Choose your measurement unit (CM/MM or Inches) and aesthetic Theme.",
        "Step 3: Hold an object against your screen to measure it physically.",
        "Step 4: Click and drag your mouse directly on the ruler to draw a digital measurement bracket.",
        "Step 5: Toggle 'Drag It' to unpin the ruler and move it freely over other windows.",
      ]}
      features={[
        "Exact Calibration: Use a credit card or diagonal screen size to match physical reality.",
        "Digital Measurement Drawing: Click and drag to record exact distances.",
        "Multi-Unit Scales: Accurate down to millimeters and 1/16th inches.",
        "Multi-Theme: Choose from Classic Yellow, Wood, Metal, or Blueprint.",
        "Draggable Mode: Use the ruler like a real physical object on your screen.",
        "Smart PPI Persistence: Saves your calibration settings locally forever.",
      ]}
      faqs={[
        { question: "How accurate is an online ruler compared to a physical one?", answer: "100% accurate, provided you calibrate it. By matching the on-screen box to a physical credit card, the browser correctly calculates your precise Pixels Per Inch (PPI)." },
        { question: "How do I use the measure tool?", answer: "Click and drag anywhere on the ruler surface. A highlight will appear with the exact calculated distance between your start and end points." },
        { question: "Does browser zoom affect accuracy?", answer: "Yes! If you zoom in/out with CTRL+ or CMD+, you change the size of the pixels. Ensure zoom is at 100%." },
      ]}
    >
      <div className="flex flex-col gap-6 max-w-6xl mx-auto w-full items-center mb-8">
        
        {/* Top Controls Grid */}
        <div className="grid lg:grid-cols-12 gap-6 w-full">
           
           {/* Calibration Card */}
           <div className="lg:col-span-5 rounded-xl border border-border bg-card shadow-sm overflow-hidden flex flex-col">
              <div className="p-4 bg-surface border-b border-border flex items-center gap-2">
                 <span className="text-xl">🎯</span>
                 <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">Calibration</h3>
              </div>
              <div className="p-6 flex-1 flex flex-col gap-4">
                 <div className="flex flex-col gap-2">
                    <button onClick={() => setCalibratingMode(calibratingMode === "card" ? "none" : "card")} className={`w-full rounded-xl py-3 text-sm font-bold transition-all shadow-sm ${calibratingMode === "card" ? "bg-primary text-primary-foreground border-2 border-primary" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>
                       Calibrate via Credit Card 💳
                    </button>
                    <button onClick={() => setCalibratingMode(calibratingMode === "diagonal" ? "none" : "diagonal")} className={`w-full rounded-xl py-3 text-sm font-bold transition-all shadow-sm ${calibratingMode === "diagonal" ? "bg-primary text-primary-foreground border-2 border-primary" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>
                       Calibrate via Screen Size 📺
                    </button>
                 </div>
                 
                 <div className="mt-2 text-center">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Current PPI</span>
                    <div className="font-mono text-xl font-black text-primary">{ppi.toFixed(2)}</div>
                 </div>
              </div>
           </div>

           {/* Preferences Card */}
           <div className="lg:col-span-7 rounded-xl border border-border bg-card shadow-sm overflow-hidden flex flex-col">
              <div className="p-4 bg-surface border-b border-border flex items-center gap-2">
                 <span className="text-xl">⚙️</span>
                 <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">Settings & Layout</h3>
              </div>
              <div className="p-6 flex-1 grid sm:grid-cols-2 gap-6">
                 
                 <div className="space-y-4">
                    <div>
                       <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Measurement Unit</label>
                       <div className="flex bg-muted p-1 rounded-lg">
                         <button onClick={() => { setUnit("cm"); setMeasureStart(null); setMeasureEnd(null); }} className={`flex-1 rounded-md py-1.5 text-xs font-bold transition-colors ${unit === "cm" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>CM / MM</button>
                         <button onClick={() => { setUnit("inch"); setMeasureStart(null); setMeasureEnd(null); }} className={`flex-1 rounded-md py-1.5 text-xs font-bold transition-colors ${unit === "inch" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>INCHES</button>
                       </div>
                    </div>
                    <div>
                       <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Orientation</label>
                       <div className="flex bg-muted p-1 rounded-lg">
                         <button onClick={() => { setOrientation("horizontal"); setMeasureStart(null); setMeasureEnd(null); }} className={`flex-1 rounded-md py-1.5 text-xs font-bold transition-colors ${orientation === "horizontal" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>HORIZONTAL</button>
                         <button onClick={() => { setOrientation("vertical"); setMeasureStart(null); setMeasureEnd(null); }} className={`flex-1 rounded-md py-1.5 text-xs font-bold transition-colors ${orientation === "vertical" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>VERTICAL</button>
                       </div>
                    </div>
                 </div>

                 <div className="space-y-4">
                    <div>
                       <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Ruler Theme</label>
                       <select value={theme} onChange={(e) => setTheme(e.target.value as Theme)} className="w-full rounded-lg border border-input-border bg-input px-3 py-2 text-sm font-bold text-foreground focus:border-primary focus:outline-none">
                         <option value="yellow">Classic Yellow</option>
                         <option value="wood">Wooden Ruler</option>
                         <option value="metal">Steel / Metal</option>
                         <option value="blueprint">Blueprint Matrix</option>
                       </select>
                    </div>
                    <div className="pt-2 flex gap-2">
                       <button onClick={toggleFullscreen} className="flex-1 rounded-lg bg-surface border border-border py-2 text-xs font-bold hover:bg-muted transition-colors">Full Screen ⤢</button>
                       <button onClick={() => { setIsDraggable(!isDraggable); setMeasureStart(null); setMeasureEnd(null); }} className={`flex-1 rounded-lg py-2 text-xs font-bold transition-colors ${isDraggable ? 'bg-orange-500 text-white' : 'bg-primary text-primary-foreground hover:bg-primary-hover'}`}>{isDraggable ? "Lock Ruler 🔒" : "Drag It ✋"}</button>
                    </div>
                 </div>

              </div>
           </div>
        </div>

        {/* Dynamic Calibration Prompts */}
        {calibratingMode === "diagonal" && (
          <div className="w-full bg-primary/10 p-6 rounded-xl border border-primary/30 animate-in fade-in slide-in-from-top-4 flex flex-col items-center text-center">
            <h3 className="mb-2 font-bold text-primary">Monitor Size Calibration</h3>
            <p className="mb-4 text-sm text-foreground">Select or enter the exact diagonal size of your monitor/phone.</p>
            <div className="flex gap-2 w-full max-w-sm">
              <select value={diagonalSize} onChange={handleDiagonalPreset} className="flex-1 rounded-xl border border-input-border bg-input px-4 py-2 font-mono text-foreground focus:border-primary focus:outline-none">
                <option value="6.1">6.1" (iPhone)</option>
                <option value="11">11" (iPad)</option>
                <option value="14">14" (Laptop)</option>
                <option value="15.6">15.6" (Std Laptop)</option>
                <option value="24">24" (Desktop)</option>
                <option value="27">27" (Large Display)</option>
                <option value="custom">Custom...</option>
              </select>
            </div>
            {diagonalSize === "custom" && (
              <div className="flex gap-2 mt-2 w-full max-w-sm">
                <input type="number" step="0.1" placeholder="Enter inches..." onChange={(e) => { const diag = parseFloat(e.target.value); if (!isNaN(diag) && diag > 0) calculatePpiFromDiagonal(diag); }} className="flex-1 rounded-xl border border-input-border bg-input px-4 py-2 font-mono text-foreground focus:border-primary focus:outline-none" />
              </div>
            )}
          </div>
        )}

        {calibratingMode === "card" && (
          <div className="w-full bg-blue-500/10 p-6 rounded-xl border border-blue-500/30 animate-in fade-in slide-in-from-top-4 flex flex-col items-center text-center">
            <h3 className="mb-2 font-bold text-blue-500">Credit Card Calibration</h3>
            <p className="mb-4 text-sm text-foreground max-w-lg">Place a standard credit card against the blue bar below. Adjust the slider until the bar matches the exact physical width.</p>
            <div id="calibration-reference" className="mb-6 h-12 rounded-lg bg-blue-600 shadow-md relative" style={{ width: `${(calibrationSize / 25.4) * ppi}px` }}>
               <div className="absolute inset-0 flex items-center justify-center text-white/50 text-xs font-bold uppercase tracking-widest">Hold Card Here</div>
            </div>
            <div className="flex items-center gap-4 w-full max-w-lg">
              <input type="range" min={50} max={200} value={ppi} onChange={(e) => setPpi(parseFloat(e.target.value))} className="flex-1 accent-blue-600" />
              <button onClick={handleCardCalibrate} className="rounded-xl bg-blue-600 px-6 py-2 font-bold text-white hover:bg-blue-700 shadow-sm">Save Calibration</button>
            </div>
          </div>
        )}

        {/* Ruler Canvas Container */}
        <div 
          ref={containerRef}
          className={`
            overflow-hidden rounded-md shadow-2xl transition-[width,height] ring-1 ring-border/50
            ${isDraggable ? 'fixed z-50 cursor-grab active:cursor-grabbing backdrop-blur-sm' : 'relative mt-4 cursor-crosshair'}
            ${isFullscreen && !isDraggable ? 'fixed inset-x-0 top-0 z-50 w-full rounded-none ring-0' : ''}
            ${orientation === "vertical" && !isDraggable ? 'mx-auto' : 'w-full'}
          `}
          style={isDraggable ? {
            top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
            width: orientation === 'horizontal' ? 'min(90vw, 1200px)' : '140px',
            height: orientation === 'horizontal' ? '140px' : 'min(90vh, 1000px)',
          } : { touchAction: "none", userSelect: "none" }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {isDraggable && (
             <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none opacity-20">
               <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-current"><polyline points="5 9 2 12 5 15"/><polyline points="9 5 12 2 15 5"/><polyline points="19 9 22 12 19 15"/><polyline points="9 19 12 22 15 19"/><line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/></svg>
             </div>
          )}
          <canvas ref={canvasRef} className="block" role="img" aria-label={`Online ruler for measuring objects in ${unit}`} />
        </div>

        {/* Dynamic Context Below Ruler */}
        {measureStart !== null && measureEnd !== null && !isDraggable && (
           <div className="flex items-center gap-4 mt-2 animate-in fade-in">
              <span className="text-sm font-bold text-foreground bg-surface border border-border px-4 py-1.5 rounded-full shadow-sm">
                 Measurement: <span className="text-primary">{Math.abs((measureEnd - measureStart) / (unit === "cm" ? ppi / 2.54 : ppi)).toFixed(2)} {unit}</span>
              </span>
              <button onClick={() => { setMeasureStart(null); setMeasureEnd(null); }} className="text-xs font-bold text-danger hover:underline">Clear</button>
           </div>
        )}

      </div>
    </ToolLayout>
  );
}
