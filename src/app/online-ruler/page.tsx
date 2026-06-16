"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import ToolLayout from "@/components/ToolLayout";

type RulerUnit = "cm" | "inch";
type Orientation = "horizontal" | "vertical";

export default function OnlineRulerPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [unit, setUnit] = useState<RulerUnit>("cm");
  const [orientation, setOrientation] = useState<Orientation>("horizontal");
  const [ppi, setPpi] = useState(96);
  const [calibratingMode, setCalibratingMode] = useState<"none" | "card" | "diagonal">("none");
  const [calibrationSize, setCalibrationSize] = useState(85.6); // Credit card width in mm
  const [diagonalSize, setDiagonalSize] = useState<string>("15.6");
  
  const [physicalWidthCm, setPhysicalWidthCm] = useState(0);
  const [physicalWidthInch, setPhysicalWidthInch] = useState(0);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDraggable, setIsDraggable] = useState(false);
  
  // Dragging Refs (better performance than state)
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
      // Prompt user to calibrate if they never have
      if (!localStorage.getItem("ruler-calibrated")) {
        setCalibratingMode("card");
      }
    }
  }, []);

  // Save PPI to localStorage when it changes
  useEffect(() => {
    localStorage.setItem("ruler-ppi", ppi.toString());
  }, [ppi]);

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

    // Use window dimensions if in full screen, otherwise rely on container sizing
    const isFloating = isFullscreen || isDraggable;
    const cw = isFullscreen ? window.innerWidth : (containerRef.current?.clientWidth || 800);
    const ch = 120;

    const dpr = window.devicePixelRatio || 1;
    
    // Set actual canvas size
    if (orientation === "horizontal") {
      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;
    } else {
      // Vertical mode
      const vw = 120;
      const vh = isFullscreen ? window.innerHeight : Math.max(600, containerRef.current?.clientHeight || 600);
      canvas.width = vw * dpr;
      canvas.height = vh * dpr;
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
    }

    // Reset transform before scaling to prevent blurriness
    ctx.resetTransform();
    ctx.scale(dpr, dpr);

    // Get physical dimension limits
    const len = orientation === "horizontal" ? parseFloat(canvas.style.width) : parseFloat(canvas.style.height);
    const depth = orientation === "horizontal" ? parseFloat(canvas.style.height) : parseFloat(canvas.style.width);

    const lenInches = len / ppi;
    const lenCm = lenInches * 2.54;
    setPhysicalWidthInch(lenInches);
    setPhysicalWidthCm(lenCm);

    // Theme colors
    const isDark = document.documentElement.classList.contains("dark");
    const bgColor = isDark ? "#ca8a04" : "#facc15"; 
    const lineColor = "#422006";
    const measureColor = "#ef4444"; // Red for measurement line
    const zeroColor = "#ef4444"; // Red zero line

    // Clear background
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, orientation === "horizontal" ? len : depth, orientation === "horizontal" ? depth : len);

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
    if (orientation === "horizontal") {
      ctx.moveTo(0, 1);
      ctx.lineTo(len, 1);
    } else {
      ctx.moveTo(1, 0);
      ctx.lineTo(1, len);
    }
    ctx.stroke();

    // Draw Zero Marker (Red Highlight)
    ctx.fillStyle = zeroColor;
    if (orientation === "horizontal") {
      ctx.fillRect(0, 0, 3, 50);
    } else {
      ctx.fillRect(0, 0, 50, 3);
    }

    // Draw markings
    for (let i = 0; i <= totalUnits; i++) {
      for (let j = 0; j < minorDivisions; j++) {
        const p = i * pixelsPerUnit + (j * pixelsPerUnit) / minorDivisions;
        if (p > len) break;

        let tickLen: number;
        let tickWidth: number;

        if (j === 0) {
          tickLen = 40;
          tickWidth = 2;
        } else if (j === minorDivisions / 2) {
          tickLen = 25;
          tickWidth = 1.5;
        } else if (j % (minorDivisions / 4) === 0 && unit === "inch") {
          tickLen = 15;
          tickWidth = 1;
        } else {
          tickLen = 10;
          tickWidth = 1;
        }

        ctx.strokeStyle = lineColor;
        ctx.lineWidth = tickWidth;
        ctx.beginPath();
        if (orientation === "horizontal") {
          ctx.moveTo(p, 0);
          ctx.lineTo(p, tickLen);
        } else {
          ctx.moveTo(0, p);
          ctx.lineTo(tickLen, p);
        }
        ctx.stroke();

        // Draw labels
        if (j === 0 && i > 0) {
          ctx.fillStyle = lineColor;
          ctx.font = "bold 16px Inter, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          if (orientation === "horizontal") {
            ctx.fillText(`${i}`, p, tickLen + 14);
          } else {
            ctx.fillText(`${i}`, tickLen + 14, p);
          }
        } else if (unit === "inch" && i > 0) {
          // Draw fraction labels for inches (1/4, 1/2, 3/4)
          ctx.fillStyle = lineColor;
          ctx.font = "10px Inter, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          if (j === 4) {
            if (orientation === "horizontal") ctx.fillText("1/4", p, tickLen + 10);
            else ctx.fillText("1/4", tickLen + 14, p);
          } else if (j === 8) {
            if (orientation === "horizontal") ctx.fillText("1/2", p, tickLen + 10);
            else ctx.fillText("1/2", tickLen + 14, p);
          } else if (j === 12) {
            if (orientation === "horizontal") ctx.fillText("3/4", p, tickLen + 10);
            else ctx.fillText("3/4", tickLen + 14, p);
          }
        }
      }
    }

    // Draw Measurement Line (if active)
    if (measureStart !== null && measureEnd !== null) {
      ctx.fillStyle = measureColor + "33"; // 20% opacity red
      ctx.strokeStyle = measureColor;
      ctx.lineWidth = 2;
      
      const startP = Math.min(measureStart, measureEnd);
      const endP = Math.max(measureStart, measureEnd);
      const mLen = endP - startP;
      
      if (orientation === "horizontal") {
        ctx.fillRect(startP, 0, mLen, depth);
        ctx.beginPath();
        ctx.moveTo(startP, 0); ctx.lineTo(startP, depth);
        ctx.moveTo(endP, 0); ctx.lineTo(endP, depth);
        ctx.stroke();
      } else {
        ctx.fillRect(0, startP, depth, mLen);
        ctx.beginPath();
        ctx.moveTo(0, startP); ctx.lineTo(depth, startP);
        ctx.moveTo(0, endP); ctx.lineTo(depth, endP);
        ctx.stroke();
      }

      // Draw measurement text
      const unitsVal = mLen / pixelsPerUnit;
      const text = `${unitsVal.toFixed(2)} ${unitLabel.split(" ")[0]}`;
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 16px Inter, sans-serif";
      
      const bgWidth = ctx.measureText(text).width + 16;
      
      if (orientation === "horizontal") {
        const tx = startP + mLen / 2;
        const ty = depth / 2;
        ctx.fillStyle = measureColor;
        ctx.fillRect(tx - bgWidth/2, ty - 14, bgWidth, 28);
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, tx, ty);
      } else {
        const tx = depth / 2;
        const ty = startP + mLen / 2;
        ctx.fillStyle = measureColor;
        ctx.fillRect(tx - bgWidth/2, ty - 14, bgWidth, 28);
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, tx, ty);
      }
    }

    // Info Labels (Only if not too small vertically)
    if (orientation === "horizontal" || len > 200) {
      ctx.fillStyle = lineColor;
      ctx.font = "bold 14px Inter, sans-serif";
      if (orientation === "horizontal") {
        ctx.textAlign = "right";
        ctx.fillText(`Unit: ${unitLabel}`, len - 20, depth - 20);
        ctx.textAlign = "left";
        ctx.fillText(`Displayed: ${lenCm.toFixed(1)} cm / ${lenInches.toFixed(2)} inch`, 20, depth - 20);
      } else {
        ctx.textAlign = "left";
        ctx.fillText(`Unit: ${unitLabel}`, 20, len - 40);
        ctx.fillText(`Displayed: ${lenCm.toFixed(1)}cm`, 20, len - 20);
      }
    }

  }, [unit, ppi, orientation, isFullscreen, isDraggable, measureStart, measureEnd]);

  useEffect(() => {
    let timeoutId: any;
    const handleResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        requestAnimationFrame(drawRuler);
      }, 50); // Debounce resize to prevent performance issues
    };
    window.addEventListener("resize", handleResize);
    // Draw immediately
    requestAnimationFrame(drawRuler);
    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(timeoutId);
    };
  }, [drawRuler]);

  // Calibration actions
  const handleCardCalibrate = () => {
    const el = document.getElementById("calibration-reference");
    if (!el) return;
    const renderedWidthPx = el.offsetWidth;
    const actualWidthInches = calibrationSize / 25.4; // mm to inches
    const newPpi = renderedWidthPx / actualWidthInches;
    setPpi(newPpi);
    setCalibratingMode("none");
    localStorage.setItem("ruler-calibrated", "true");
  };

  const handleDiagonalPreset = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setDiagonalSize(val);
    const diag = parseFloat(val);
    if (!isNaN(diag) && diag > 0) {
      calculatePpiFromDiagonal(diag);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      // Guard for Safari
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(err => console.warn(err));
      } else {
        alert("Full screen mode is not supported in this browser. Try turning your device sideways.");
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => setIsFullscreen(false));
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);
  // Clear drag state when disabled
  useEffect(() => {
    if (!isDraggable && containerRef.current) {
      containerRef.current.style.transform = '';
      positionRef.current = { x: 0, y: 0 };
    }
  }, [isDraggable]);
  // Measurement tool logic
  const handlePointerDown = (e: React.PointerEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    if (isDraggable) {
      // Logic for dragging the whole ruler
      isDraggingRef.current = true;
      dragStartRef.current = { x: e.clientX - positionRef.current.x, y: e.clientY - positionRef.current.y };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    } else {
      // Logic for measurement tool
      const rect = canvas.getBoundingClientRect();
      const p = orientation === "horizontal" ? e.clientX - rect.left : e.clientY - rect.top;
      setMeasureStart(p);
      setMeasureEnd(p);
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isDraggable && isDraggingRef.current) {
      positionRef.current = {
        x: e.clientX - dragStartRef.current.x,
        y: e.clientY - dragStartRef.current.y
      };
      if (containerRef.current) {
        containerRef.current.style.transform = `translate(calc(-50% + ${positionRef.current.x}px), calc(-50% + ${positionRef.current.y}px))`;
      }
    } else if (!isDraggable && measureStart !== null) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const p = orientation === "horizontal" ? e.clientX - rect.left : e.clientY - rect.top;
      setMeasureEnd(p);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isDraggable) {
      isDraggingRef.current = false;
    } else {
      // Leave the measurement line visible until next click
    }
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };

  const clearMeasurement = () => {
    setMeasureStart(null);
    setMeasureEnd(null);
  };

  return (
    <ToolLayout
      title="Online Ruler (cm/mm & inches)"
      description="Measure objects directly on your screen with this highly accurate online ruler. Features full-screen mode, draggable floating ruler, and precise monitor calibration."
      slug="online-ruler"
      howToUse={[
        "Step 1: Select your preferred measurement unit (Centimeters or Inches) and Orientation.",
        "Step 2: Place the object you want to measure gently against your screen.",
        "Step 3: Click and drag anywhere on the ruler to draw a Measurement Line and instantly calculate length.",
        "Step 4: For maximum accuracy, click the 'Calibrate by Screen Size 📺' button to match your exact monitor.",
        "Step 5: Use 'Full Screen' or 'Drag It' modes to measure larger objects more easily."
      ]}
      features={[
        "Interactive Measure Tool: Click and drag on the ruler to dynamically measure distance.",
        "Vertical & Horizontal orientations available",
        "Accurate Centimeter (cm) and Millimeter (mm) scales",
        "Accurate Inch scale with standard 1/16th fractional markings (1/4, 1/2, 3/4 labels)",
        "Advanced Screen Size Calibration via one-click presets (15.6\", 24\", etc.)",
        "Credit Card Calibration for manual scaling",
        "Full Screen Mode for maximum edge-to-edge measuring space",
        "Draggable Mode: Move the ruler freely anywhere on your screen",
      ]}
      faqs={[
        {
          question: "How accurate is an online ruler compared to a physical one?",
          answer:
            "An online ruler can be 100% accurate, provided your screen's pixel density (PPI) is calibrated correctly. By entering your exact monitor size (e.g. 24 inch) or using a credit card to calibrate, we force the virtual ruler to match real-world dimensions perfectly.",
        },
        {
          question: "How do I use the measure tool?",
          answer:
            "Simply click and drag your mouse (or finger on mobile) anywhere across the yellow ruler. A red highlight will appear and instantly display the exact distance between the two points.",
        },
        {
          question: "How do I find my screen's diagonal size?",
          answer:
            "If you are using a laptop, it is usually 13.3, 14, 15.6, or 16 inches. For external monitors, standard sizes are 24, 27, or 32 inches. Check your device specifications if you are unsure.",
        },
        {
          question: "Does browser zoom affect the accuracy of the ruler?",
          answer:
            "Yes, if you use CTRL+ / CMD+ to zoom in or out on your browser, it will distort the physical size of the pixels. For accurate measurements, ensure your browser zoom is set to exactly 100%.",
        },
      ]}
    >
      <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full items-center">
        
        {/* Dynamic Titles */}
        <div className="text-center flex flex-col gap-2">
          <h2 className="text-2xl sm:text-3xl font-black text-foreground">Actual size of Online Ruler ({unit === 'cm' ? 'cm/mm' : 'inches'})</h2>
          <div className="inline-flex flex-col items-center justify-center bg-primary/10 border border-primary/20 text-primary px-6 py-3 rounded-2xl font-bold shadow-sm mx-auto mt-2">
            <span className="text-xl">Displayed Width: {physicalWidthCm.toFixed(1)} cm</span>
            <span className="text-sm opacity-80 font-mono mt-1">({(physicalWidthCm * 10).toFixed(0)} mm | {physicalWidthInch.toFixed(2)} inch)</span>
          </div>
          <p className="text-sm font-bold text-muted-foreground mt-1 flex items-center justify-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-warning"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            Ensure browser zoom is at 100% for maximum accuracy
          </p>
        </div>

        {/* Controls Row */}
        <div className="flex flex-wrap justify-center gap-3 w-full">
          {/* Unit Toggle */}
          <div className="flex rounded-xl border border-border bg-surface p-1 shadow-sm">
            <button
              onClick={() => { setUnit("cm"); clearMeasurement(); }}
              className={`rounded-lg px-4 py-2 text-sm font-bold transition-colors ${
                unit === "cm"
                  ? "bg-foreground text-background shadow-md"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              cm / mm
            </button>
            <button
              onClick={() => { setUnit("inch"); clearMeasurement(); }}
              className={`rounded-lg px-4 py-2 text-sm font-bold transition-colors ${
                unit === "inch"
                  ? "bg-foreground text-background shadow-md"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Inches
            </button>
          </div>

          {/* Orientation Toggle */}
          <div className="flex rounded-xl border border-border bg-surface p-1 shadow-sm">
            <button
              onClick={() => { setOrientation("horizontal"); clearMeasurement(); }}
              className={`rounded-lg px-4 py-2 text-sm font-bold transition-colors ${
                orientation === "horizontal"
                  ? "bg-foreground text-background shadow-md"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Horizontal ↔
            </button>
            <button
              onClick={() => { setOrientation("vertical"); clearMeasurement(); }}
              className={`rounded-lg px-4 py-2 text-sm font-bold transition-colors ${
                orientation === "vertical"
                  ? "bg-foreground text-background shadow-md"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Vertical ↕
            </button>
          </div>

          <button
            onClick={() => setCalibratingMode(calibratingMode === "diagonal" ? "none" : "diagonal")}
            className="rounded-xl bg-green-600 text-white px-5 py-2 text-sm font-bold hover:bg-green-700 shadow-sm flex items-center gap-2 transition-transform active:scale-95"
          >
            Calibrate by Screen Size 📺
          </button>
          
          <button
            onClick={() => setCalibratingMode(calibratingMode === "card" ? "none" : "card")}
            className="rounded-xl bg-blue-600 text-white px-5 py-2 text-sm font-bold hover:bg-blue-700 shadow-sm flex items-center gap-2 transition-transform active:scale-95"
          >
            Credit Card Scale 💳
          </button>

          <button
            onClick={toggleFullscreen}
            className="rounded-xl bg-rose-600 text-white px-5 py-2 text-sm font-bold hover:bg-rose-700 shadow-sm flex items-center gap-2 transition-transform active:scale-95"
          >
            {isFullscreen ? "Exit Full Screen" : "Full Screen ⤢"}
          </button>
          
          <button
            onClick={() => { setIsDraggable(!isDraggable); clearMeasurement(); }}
            className={`rounded-xl px-5 py-2 text-sm font-bold shadow-sm flex items-center gap-2 transition-all active:scale-95 ${isDraggable ? 'bg-orange-600 text-white ring-4 ring-orange-300' : 'bg-sky-500 text-white hover:bg-sky-600'}`}
          >
            {isDraggable ? "Lock Ruler 🔒" : "Drag It ✋"}
          </button>
        </div>

        {/* Calibration Panels */}
        {calibratingMode === "diagonal" && (
          <div className="w-full max-w-lg bg-surface p-6 rounded-2xl border border-green-500/30 shadow-lg animate-in fade-in slide-in-from-top-4 flex flex-col items-center text-center">
            <h3 className="mb-2 font-bold text-foreground">Monitor Size Calibration</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Select or enter the exact diagonal size of your monitor/phone. We will use your screen resolution to calculate the physical PPI perfectly.
            </p>
            <div className="flex gap-2 w-full">
              <select
                value={diagonalSize}
                onChange={handleDiagonalPreset}
                className="flex-1 rounded-xl border border-input-border bg-input px-4 py-2 font-mono text-foreground focus:border-green-500 focus:outline-none appearance-none"
              >
                <option value="6.1">6.1" (iPhone Standard)</option>
                <option value="6.7">6.7" (iPhone Pro Max)</option>
                <option value="11">11" (iPad)</option>
                <option value="13.3">13.3" (MacBook Air)</option>
                <option value="14">14" (Laptop)</option>
                <option value="15.6">15.6" (Standard Laptop)</option>
                <option value="16">16" (MacBook Pro)</option>
                <option value="24">24" (Desktop Monitor)</option>
                <option value="27">27" (Large Monitor)</option>
                <option value="32">32" (Ultra Wide)</option>
                <option value="custom">Custom...</option>
              </select>
            </div>
            {diagonalSize === "custom" && (
              <div className="flex gap-2 mt-2 w-full">
                <input
                  type="number"
                  step="0.1"
                  placeholder="Enter inches..."
                  onChange={(e) => {
                    const diag = parseFloat(e.target.value);
                    if (!isNaN(diag) && diag > 0) calculatePpiFromDiagonal(diag);
                  }}
                  className="flex-1 rounded-xl border border-input-border bg-input px-4 py-2 font-mono text-foreground focus:border-green-500 focus:outline-none"
                />
              </div>
            )}
          </div>
        )}

        {calibratingMode === "card" && (
          <div className="w-fit min-w-[300px] max-w-[95vw] bg-surface p-6 rounded-2xl border border-blue-500/30 shadow-lg animate-in fade-in slide-in-from-top-4 flex flex-col items-center text-center">
            <h3 className="mb-2 font-bold text-foreground">Credit Card Calibration</h3>
            <p className="mb-4 text-sm text-muted-foreground max-w-lg">
              Place any standard credit card against the blue bar. Adjust the slider until the bar perfectly matches the physical width of the card.
            </p>
            <div
              id="calibration-reference"
              className="mb-6 h-12 rounded-lg bg-blue-600 shadow-inner"
              style={{ width: `${(calibrationSize / 25.4) * ppi}px` }}
            />
            <div className="flex items-center gap-4 w-full max-w-lg">
              <input
                type="range"
                min={50}
                max={200}
                value={ppi}
                onChange={(e) => setPpi(parseFloat(e.target.value))}
                className="flex-1 accent-blue-600"
              />
              <button
                onClick={handleCardCalibrate}
                className="rounded-xl bg-blue-600 px-6 py-2 font-bold text-white hover:bg-blue-700"
              >
                Done
              </button>
            </div>
          </div>
        )}

        {measureStart !== null && measureEnd !== null && !isDraggable && (
          <div className="flex items-center justify-center gap-4 mb-2 animate-in fade-in">
            <span className="text-sm font-bold bg-muted px-4 py-1 rounded-full text-muted-foreground">Measure Tool Active</span>
            <button onClick={clearMeasurement} className="text-xs font-bold text-danger hover:underline">Clear Measurement</button>
          </div>
        )}

        {/* Ruler Canvas Container */}
        <div 
          ref={containerRef}
          className={`
            overflow-hidden shadow-2xl transition-[width,height]
            ${isDraggable 
              ? 'fixed z-50 cursor-grab active:cursor-grabbing backdrop-blur-sm' 
              : 'relative mt-2 cursor-crosshair'
            }
            ${isFullscreen && !isDraggable ? 'fixed inset-x-0 top-0 z-50 w-full' : ''}
            ${orientation === "vertical" && !isDraggable ? 'mx-auto' : 'w-full'}
          `}
          style={isDraggable ? {
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: orientation === 'horizontal' ? 'min(90vw, 1000px)' : '120px',
            height: orientation === 'horizontal' ? '120px' : 'min(90vh, 800px)',
            // Reset state translate, use inline transform applied by Ref during drag
          } : {
            touchAction: "none", // Prevent scrolling when measuring
            userSelect: "none"
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {isDraggable && (
             <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none opacity-20">
               <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-black"><polyline points="5 9 2 12 5 15"/><polyline points="9 5 12 2 15 5"/><polyline points="19 9 22 12 19 15"/><polyline points="9 19 12 22 15 19"/><line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/></svg>
             </div>
          )}
          <canvas 
            ref={canvasRef} 
            className="block" 
            role="img" 
            aria-label={`Online ruler for measuring objects in ${unit}`} 
          />
        </div>

      </div>
    </ToolLayout>
  );
}
