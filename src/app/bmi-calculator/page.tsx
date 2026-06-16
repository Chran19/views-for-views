"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

type Unit = "metric" | "imperial";

const BMI_CATEGORIES = [
  { label: "Severe Thinness", range: "< 16.0", color: "text-blue-600", bg: "bg-blue-600", min: 0, max: 16.0 },
  { label: "Moderate Thinness", range: "16.0 – 16.9", color: "text-blue-500", bg: "bg-blue-500", min: 16.0, max: 17.0 },
  { label: "Mild Thinness", range: "17.0 – 18.4", color: "text-blue-400", bg: "bg-blue-400", min: 17.0, max: 18.5 },
  { label: "Normal", range: "18.5 – 24.9", color: "text-success", bg: "bg-success", min: 18.5, max: 25 },
  { label: "Overweight", range: "25.0 – 29.9", color: "text-warning", bg: "bg-warning", min: 25, max: 30 },
  { label: "Obese Class I", range: "30.0 – 34.9", color: "text-orange-500", bg: "bg-orange-500", min: 30, max: 35 },
  { label: "Obese Class II", range: "35.0 – 39.9", color: "text-danger", bg: "bg-danger", min: 35, max: 40 },
  { label: "Obese Class III", range: "≥ 40.0", color: "text-red-700", bg: "bg-red-700", min: 40, max: 100 },
];

export default function BmiCalculatorPage() {
  const [unit, setUnit] = useState<Unit>("metric");
  const [heightCm, setHeightCm] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [heightFt, setHeightFt] = useState("");
  const [heightIn, setHeightIn] = useState("");
  const [weightLbs, setWeightLbs] = useState("");
  const [result, setResult] = useState<{
     bmi: number;
     ponderalIndex: number;
     category: typeof BMI_CATEGORIES[0];
     healthyRangeStr: string;
     weightDiffStr: string;
     diffAmount: number;
     isHealthy: boolean;
  } | null>(null);

  const calculate = () => {
    let h: number, w: number; // h in meters, w in kg

    if (unit === "metric") {
      h = parseFloat(heightCm) / 100;
      w = parseFloat(weightKg);
    } else {
      const totalInches = parseFloat(heightFt) * 12 + (parseFloat(heightIn) || 0);
      h = totalInches * 0.0254;
      w = parseFloat(weightLbs) * 0.453592;
    }

    if (!h || !w || h <= 0 || w <= 0) return;

    const bmiVal = w / (h * h);
    const roundedBmi = Math.round(bmiVal * 10) / 10;
    
    // Ponderal Index (Corpulence Index) = weight / height^3
    const ponderalIndex = Math.round((w / (h * h * h)) * 10) / 10;

    const category = BMI_CATEGORIES.find((c) => roundedBmi >= c.min && roundedBmi < c.max) || BMI_CATEGORIES[7];

    const minWeightKg = 18.5 * h * h;
    const maxWeightKg = 24.9 * h * h;

    let healthyRangeStr = "";
    let weightDiffStr = "";
    let diffAmount = 0;
    let isHealthy = false;

    if (roundedBmi >= 18.5 && roundedBmi <= 24.9) {
       isHealthy = true;
       weightDiffStr = "You are within the healthy weight range.";
    } else if (roundedBmi < 18.5) {
       diffAmount = minWeightKg - w;
    } else {
       diffAmount = w - maxWeightKg;
    }

    if (unit === "metric") {
      healthyRangeStr = `${minWeightKg.toFixed(1)} – ${maxWeightKg.toFixed(1)} kg`;
      if (!isHealthy) weightDiffStr = `To reach a normal BMI, you need to ${roundedBmi < 18.5 ? "gain" : "lose"} ${diffAmount.toFixed(1)} kg.`;
    } else {
      healthyRangeStr = `${(minWeightKg * 2.20462).toFixed(1)} – ${(maxWeightKg * 2.20462).toFixed(1)} lbs`;
      if (!isHealthy) weightDiffStr = `To reach a normal BMI, you need to ${roundedBmi < 18.5 ? "gain" : "lose"} ${(diffAmount * 2.20462).toFixed(1)} lbs.`;
    }

    setResult({
       bmi: roundedBmi,
       ponderalIndex,
       category,
       healthyRangeStr,
       weightDiffStr,
       diffAmount,
       isHealthy
    });
  };

  const clear = () => {
     setResult(null);
     setHeightCm(""); setWeightKg("");
     setHeightFt(""); setHeightIn(""); setWeightLbs("");
  };

  return (
    <ToolLayout
      title="Advanced BMI Calculator"
      description="Calculate Body Mass Index (BMI) and Ponderal Index. Get a detailed health breakdown, ideal weight targets, and visual category tracking."
      slug="bmi-calculator"
      howToUse={[
        "Select your measurement system: Metric (kg/cm) or Imperial (lbs/ft).",
        "Enter your height and weight into the respective fields.",
        "Click 'Calculate BMI' to process your metrics.",
        "Your score will appear on the color-coded speedometer gauge.",
        "Review the target guide to see exactly how many pounds/kilograms you need to lose or gain to reach a 'Normal' classification.",
        "Check your 'Ponderal Index' below the BMI, which provides a more accurate scale for particularly tall or short individuals.",
      ]}
      features={[
        "Supports standard Imperial (feet/inches/pounds) and Metric (cm/kg) inputs",
        "Detailed 8-tier WHO category breakdown (from Severe Thinness to Obese Class III)",
        "Calculates specific weight-loss or weight-gain targets to reach a 'Normal' BMI",
        "Includes Ponderal Index (Corpulence Index) calculation for better extreme-height accuracy",
        "Interactive color-segmented BMI gauge for visual tracking",
        "Generates a personalized healthy weight bracket based on your height",
        "100% Client-side privacy—health metrics are never sent to a server",
      ]}
      faqs={[
        {
          question: "What is BMI and how is it calculated?",
          answer: "BMI (Body Mass Index) estimates body fat based on height and weight. The metric formula is weight (kg) ÷ height (m)². The imperial formula is [weight (lb) ÷ height (in)²] × 703.",
        },
        {
          question: "What is the Ponderal Index?",
          answer: "The Ponderal Index (PI) is similar to BMI but divides weight by height cubed (m³). Because humans are 3-dimensional, the PI scales better for very short or very tall people, whereas BMI often unfairly penalizes tall people.",
        },
        {
          question: "Why is BMI not always accurate?",
          answer: "BMI only measures mass, it cannot distinguish between fat and muscle. A heavily muscled athlete may weigh enough to be classified as 'Obese' by BMI standards, even if their body fat percentage is exceptionally low.",
        },
        {
          question: "What are the WHO BMI categories?",
          answer: "The primary World Health Organization brackets are: Underweight (<18.5), Normal (18.5 - 24.9), Overweight (25 - 29.9), and Obese (≥30). Our tool further breaks these down into 8 precise medical sub-categories.",
        },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start mb-8">
         {/* Calculator Column */}
         <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
               
               <div className="flex bg-muted p-1 rounded-xl w-full mb-6">
                 <button onClick={() => {setUnit("metric"); setResult(null);}} className={`flex-1 rounded-lg py-2.5 text-xs font-bold tracking-wide transition-all ${unit === "metric" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
                   METRIC (kg/cm)
                 </button>
                 <button onClick={() => {setUnit("imperial"); setResult(null);}} className={`flex-1 rounded-lg py-2.5 text-xs font-bold tracking-wide transition-all ${unit === "imperial" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
                   IMPERIAL (lbs/in)
                 </button>
               </div>

               <div className="space-y-5">
                 {unit === "metric" ? (
                   <>
                     <div>
                       <label htmlFor="height-cm" className="mb-2 block text-sm font-bold text-foreground">Height (cm)</label>
                       <input id="height-cm" type="number" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} placeholder="e.g., 175" className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-lg font-mono text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none" />
                     </div>
                     <div>
                       <label htmlFor="weight-kg" className="mb-2 block text-sm font-bold text-foreground">Weight (kg)</label>
                       <input id="weight-kg" type="number" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} placeholder="e.g., 70" className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-lg font-mono text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none" />
                     </div>
                   </>
                 ) : (
                   <>
                     <div>
                       <label className="mb-2 block text-sm font-bold text-foreground">Height</label>
                       <div className="flex gap-3">
                         <div className="flex-1">
                           <input type="number" value={heightFt} onChange={(e) => setHeightFt(e.target.value)} placeholder="Feet" className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-lg font-mono text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none" id="height-ft" />
                         </div>
                         <div className="flex-1">
                           <input type="number" value={heightIn} onChange={(e) => setHeightIn(e.target.value)} placeholder="Inches" className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-lg font-mono text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none" id="height-in" />
                         </div>
                       </div>
                     </div>
                     <div>
                       <label htmlFor="weight-lbs" className="mb-2 block text-sm font-bold text-foreground">Weight (lbs)</label>
                       <input id="weight-lbs" type="number" value={weightLbs} onChange={(e) => setWeightLbs(e.target.value)} placeholder="e.g., 154" className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-lg font-mono text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none" />
                     </div>
                   </>
                 )}
               </div>

               <div className="mt-6 flex gap-3">
                  <button onClick={calculate} className="flex-1 rounded-xl bg-primary px-6 py-3.5 text-sm font-bold tracking-wider text-primary-foreground hover:bg-primary-hover shadow-sm transition-all">
                     CALCULATE BMI
                  </button>
                  {result && (
                     <button onClick={clear} className="rounded-xl border border-border bg-surface px-6 py-3.5 text-sm font-bold text-muted-foreground hover:text-foreground transition-all">
                        CLEAR
                     </button>
                  )}
               </div>
            </div>
         </div>

         {/* Results Dashboard */}
         <div className="lg:col-span-7 flex flex-col gap-6">
            {!result ? (
               <div className="h-full rounded-xl border border-dashed border-border bg-card/50 flex flex-col items-center justify-center p-12 text-center text-muted-foreground min-h-[300px]">
                  <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4 opacity-50"><path d="m2 16 4.5-4.5a3 3 0 0 1 4.24 0l1.5 1.5a3 3 0 0 0 4.25 0l4.5-4.5"/><path d="M21 21v-4"/><path d="M17 21v-8"/><path d="M13 21v-4"/><path d="M9 21v-8"/><path d="M5 21v-4"/></svg>
                  <p className="font-semibold">Enter your height and weight to see your health analysis.</p>
               </div>
            ) : (
               <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                  {/* Top Result Card */}
                  <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
                     <div className="bg-surface border-b border-border p-4 text-center">
                        <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Your Body Mass Index</div>
                        <div className={`text-6xl md:text-7xl font-black tracking-tighter ${result.category.color}`}>
                           {result.bmi.toFixed(1)}
                        </div>
                        <div className={`mt-2 inline-block px-4 py-1 rounded-full text-sm font-bold border border-current ${result.category.color} bg-background`}>
                           {result.category.label}
                        </div>
                     </div>
                     
                     {/* Segmented Visual Gauge */}
                     <div className="p-6">
                        <div className="relative h-4 w-full rounded-full overflow-hidden flex bg-muted mb-2">
                           <div className="h-full w-[18.5%] bg-blue-400"></div>
                           <div className="h-full w-[6.4%] bg-success"></div>
                           <div className="h-full w-[5%] bg-warning"></div>
                           <div className="h-full w-[10%] bg-orange-500"></div>
                           <div className="h-full flex-1 bg-danger"></div>
                        </div>
                        <div className="relative h-6 w-full mb-4">
                           <div className="absolute top-0 -ml-1.5 h-4 w-3 rounded-sm bg-foreground shadow-md transition-all duration-700 ease-out z-10 border-2 border-background" style={{ left: `${Math.min(100, (result.bmi / 50) * 100)}%` }}></div>
                           <div className="absolute top-2 w-full flex text-[10px] text-muted-foreground font-mono">
                              <span className="absolute" style={{ left: '18.5%' }}>18.5</span>
                              <span className="absolute" style={{ left: '24.9%' }}>25</span>
                              <span className="absolute" style={{ left: '30%' }}>30</span>
                              <span className="absolute" style={{ left: '40%' }}>40</span>
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Target & Ponderal Index Cards */}
                  <div className="grid sm:grid-cols-2 gap-4">
                     <div className={`rounded-xl border p-5 shadow-sm ${result.isHealthy ? 'border-success/30 bg-success/5' : 'border-warning/30 bg-warning/5'}`}>
                        <div className="flex items-center gap-2 mb-3">
                           <span className="text-xl">{result.isHealthy ? '✅' : '⚖️'}</span>
                           <h3 className="text-sm font-bold text-foreground">Target Weight</h3>
                        </div>
                        <div className="text-xs text-muted-foreground mb-2">Healthy Range:</div>
                        <div className="text-lg font-black font-mono text-foreground mb-3">{result.healthyRangeStr}</div>
                        <div className={`text-xs font-semibold ${result.isHealthy ? 'text-success' : 'text-warning'}`}>{result.weightDiffStr}</div>
                     </div>

                     <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                        <div className="flex items-center gap-2 mb-3">
                           <span className="text-xl">📏</span>
                           <h3 className="text-sm font-bold text-foreground">Ponderal Index</h3>
                        </div>
                        <div className="text-xs text-muted-foreground mb-2">Corpulence Index (kg/m³):</div>
                        <div className="text-2xl font-black font-mono text-primary mb-2">{result.ponderalIndex.toFixed(1)}</div>
                        <div className="text-[10px] leading-tight text-muted-foreground">Normal PI range is 11–15. PI scales better than BMI for extreme heights.</div>
                     </div>
                  </div>
               </div>
            )}
         </div>
      </div>

      {/* Full Categories Table */}
      <div className="mt-8 rounded-xl border border-border bg-card shadow-sm overflow-hidden">
         <div className="bg-surface p-4 border-b border-border">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">WHO BMI Classifications</h3>
         </div>
         <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
               <thead className="bg-muted text-xs uppercase text-muted-foreground">
                  <tr>
                     <th className="px-6 py-3 font-semibold">Classification</th>
                     <th className="px-6 py-3 font-semibold border-l border-border">BMI Range</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-border">
                  {BMI_CATEGORIES.map((cat) => (
                     <tr key={cat.label} className={`transition-colors ${result && result.category.label === cat.label ? 'bg-primary/5' : 'hover:bg-surface-hover'}`}>
                        <td className="px-6 py-3 flex items-center gap-3">
                           <span className={`w-3 h-3 rounded-full ${cat.bg}`}></span>
                           <span className={`font-semibold ${result && result.category.label === cat.label ? cat.color : 'text-foreground'}`}>
                              {cat.label} {result && result.category.label === cat.label && "(You)"}
                           </span>
                        </td>
                        <td className="px-6 py-3 border-l border-border font-mono text-muted-foreground">
                           {cat.range}
                        </td>
                     </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </div>

    </ToolLayout>
  );
}
