"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import ToolLayout from "@/components/ToolLayout";

type RulerUnit = "cm" | "inch";

export default function OnlineRulerPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [unit, setUnit] = useState<RulerUnit>("cm");
  const [ppi, setPpi] = useState(96);
  const [calibrating, setCalibrating] = useState(false);
  const [calibrationSize, setCalibrationSize] = useState(85.6); // Credit card width in mm

  // Detect PPI based on screen
  useEffect(() => {
    // Try to get devicePixelRatio for better accuracy
    const dpr = window.devicePixelRatio || 1;
    // Standard screen PPI estimation
    setPpi(96 * dpr);
  }, []);

  const drawRuler = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const container = canvas.parentElement;
    if (!container) return;

    const width = container.clientWidth;
    const height = 140;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    // Get theme colors
    const isDark = document.documentElement.classList.contains("dark");
    const bgColor = isDark ? "#141925" : "#ffffff";
    const lineColor = isDark ? "#e2e8f0" : "#0f172a";
    const accentColor = "#6366f1";
    const mutedColor = isDark ? "#64748b" : "#94a3b8";

    // Clear
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);

    // Calculate pixels per unit
    let pixelsPerUnit: number;
    let majorInterval: number;
    let minorDivisions: number;
    let unitLabel: string;

    if (unit === "cm") {
      pixelsPerUnit = ppi / 2.54; // pixels per cm
      majorInterval = 1;
      minorDivisions = 10;
      unitLabel = "cm";
    } else {
      pixelsPerUnit = ppi; // pixels per inch
      majorInterval = 1;
      minorDivisions = 16;
      unitLabel = "in";
    }

    const totalUnits = Math.ceil(width / pixelsPerUnit) + 1;

    // Draw ruler
    const rulerTop = 20;
    const rulerHeight = height - 40;

    // Draw main line
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, rulerTop);
    ctx.lineTo(width, rulerTop);
    ctx.stroke();

    // Draw markings
    for (let i = 0; i <= totalUnits; i++) {
      for (let j = 0; j < minorDivisions; j++) {
        const x = i * pixelsPerUnit + (j * pixelsPerUnit) / minorDivisions;
        if (x > width) break;

        let tickHeight: number;
        let tickWidth: number;

        if (j === 0) {
          // Major tick
          tickHeight = rulerHeight * 0.8;
          tickWidth = 2;
          ctx.strokeStyle = lineColor;
        } else if (j === minorDivisions / 2) {
          // Half tick
          tickHeight = rulerHeight * 0.5;
          tickWidth = 1.5;
          ctx.strokeStyle = lineColor;
        } else if (j % (minorDivisions / 4) === 0 && unit === "inch") {
          // Quarter tick (inches only)
          tickHeight = rulerHeight * 0.35;
          tickWidth = 1;
          ctx.strokeStyle = mutedColor;
        } else {
          // Minor tick
          tickHeight = rulerHeight * 0.2;
          tickWidth = 1;
          ctx.strokeStyle = mutedColor;
        }

        ctx.lineWidth = tickWidth;
        ctx.beginPath();
        ctx.moveTo(x, rulerTop);
        ctx.lineTo(x, rulerTop + tickHeight);
        ctx.stroke();

        // Number label for major ticks
        if (j === 0 && i > 0) {
          ctx.fillStyle = accentColor;
          ctx.font = "bold 14px Inter, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`${i}`, x, rulerTop + rulerHeight * 0.8 + 14);
        }
      }
    }

    // Unit label
    ctx.fillStyle = mutedColor;
    ctx.font = "12px Inter, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(unitLabel, 4, height - 8);
  }, [unit, ppi]);

  useEffect(() => {
    drawRuler();
    const handleResize = () => drawRuler();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [drawRuler]);

  const handleCalibrate = () => {
    // Measure the rendered width of the calibration element
    const el = document.getElementById("calibration-reference");
    if (!el) return;
    const renderedWidthPx = el.offsetWidth;
    const actualWidthInches = calibrationSize / 25.4; // mm to inches
    const newPpi = renderedWidthPx / actualWidthInches;
    setPpi(newPpi);
    setCalibrating(false);
  };

  return (
    <ToolLayout
      title="Online Ruler"
      description="Measure objects on your screen with an accurate online ruler. Supports cm, inches, and pixel measurements with calibration."
      slug="online-ruler"
      howToUse={[
        "Place an object against your screen to measure it.",
        "Switch between centimeters and inches using the toggle.",
        "For accurate measurements, calibrate using a credit card or coin.",
        "The ruler adjusts automatically when you resize the window.",
      ]}
      features={[
        "Centimeter and inch scales",
        "Screen calibration support",
        "Credit card size reference",
        "Responsive to window size",
        "High-DPI screen support",
        "Works completely offline",
        "No data sent anywhere",
        "Mobile-friendly interface",
      ]}
      faqs={[
        {
          question: "How accurate is this online ruler?",
          answer:
            "Accuracy depends on your screen's PPI (pixels per inch). Use the calibration feature with a credit card for the most accurate measurements.",
        },
        {
          question: "How do I calibrate the ruler?",
          answer:
            "Click 'Calibrate', place a credit card against the calibration bar on screen, and adjust until it matches. This teaches the ruler your screen's actual size.",
        },
        {
          question: "Does this work on mobile devices?",
          answer:
            "Yes! The ruler works on any device with a screen. Just remember that screen sizes vary, so calibration is recommended for precise measurements.",
        },
        {
          question: "Why are my measurements slightly off?",
          answer:
            "Screens have different pixel densities. The default PPI might not match your screen exactly. Use the calibration feature for precise results.",
        },
      ]}
    >
      {/* Unit Toggle */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex rounded-xl border border-border bg-surface p-1">
          <button
            onClick={() => setUnit("cm")}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              unit === "cm"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Centimeters
          </button>
          <button
            onClick={() => setUnit("inch")}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              unit === "inch"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Inches
          </button>
        </div>
        <button
          onClick={() => setCalibrating(!calibrating)}
          className="rounded-lg bg-muted px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-border hover:text-foreground"
        >
          ⚙️ Calibrate
        </button>
      </div>

      {/* Calibration Panel */}
      {calibrating && (
        <div className="mb-4 rounded-xl border border-warning/30 bg-warning/5 p-4">
          <h3 className="mb-2 text-sm font-semibold text-foreground">
            Calibration
          </h3>
          <p className="mb-3 text-sm text-muted-foreground">
            Place a credit card against the bar below. Adjust the slider until
            the bar matches the card width (85.6mm / 3.37in).
          </p>
          <div
            id="calibration-reference"
            className="mb-3 h-8 rounded-lg bg-primary"
            style={{ width: `${(calibrationSize / 25.4) * ppi}px` }}
          />
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={50}
              max={200}
              value={ppi}
              onChange={(e) => setPpi(parseFloat(e.target.value))}
              className="flex-1 accent-primary"
            />
            <span className="text-sm font-mono text-muted-foreground w-20">
              {ppi.toFixed(0)} PPI
            </span>
            <button
              onClick={handleCalibrate}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Ruler Canvas */}
      <div className="w-full overflow-hidden rounded-xl border-2 border-border">
        <canvas ref={canvasRef} className="w-full" />
      </div>

      <p className="mt-3 text-center text-sm text-muted-foreground">
        Current PPI: {ppi.toFixed(0)} · Place an object against your screen to
        measure it
      </p>
    </ToolLayout>
  );
}
