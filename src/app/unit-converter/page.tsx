"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

// Detailed Unit conversions mapping based on a base unit for each category
const UNITS = {
  Length: {
    base: "meter",
    units: {
      "meter": 1,
      "kilometer": 1000,
      "centimeter": 0.01,
      "millimeter": 0.001,
      "mile": 1609.344,
      "yard": 0.9144,
      "foot": 0.3048,
      "inch": 0.0254,
      "nautical mile": 1852,
    }
  },
  Weight: {
    base: "gram",
    units: {
      "gram": 1,
      "kilogram": 1000,
      "milligram": 0.001,
      "metric ton": 1000000,
      "pound": 453.59237,
      "ounce": 28.34952,
      "stone": 6350.29318,
    }
  },
  "Data Storage": {
    base: "byte",
    units: {
      "bit": 0.125,
      "byte": 1,
      "kilobyte (KB)": 1024,
      "megabyte (MB)": 1048576,
      "gigabyte (GB)": 1073741824,
      "terabyte (TB)": 1099511627776,
      "petabyte (PB)": 1125899906842624,
    }
  },
  Area: {
    base: "square meter",
    units: {
      "square meter": 1,
      "square kilometer": 1000000,
      "square mile": 2589988.11,
      "square yard": 0.836127,
      "square foot": 0.092903,
      "square inch": 0.00064516,
      "hectare": 10000,
      "acre": 4046.85642,
    }
  },
  Volume: {
    base: "liter",
    units: {
      "liter": 1,
      "milliliter": 0.001,
      "cubic meter": 1000,
      "gallon (US)": 3.78541178,
      "quart (US)": 0.946352946,
      "pint (US)": 0.473176473,
      "cup (US)": 0.24,
      "fluid ounce (US)": 0.0295735296,
    }
  },
  Time: {
    base: "second",
    units: {
      "millisecond": 0.001,
      "second": 1,
      "minute": 60,
      "hour": 3600,
      "day": 86400,
      "week": 604800,
      "month (30 days)": 2592000,
      "year (365 days)": 31536000,
    }
  },
  Speed: {
    base: "meter per second",
    units: {
      "meter per second": 1,
      "kilometer per hour": 0.277777778,
      "mile per hour": 0.44704,
      "foot per second": 0.3048,
      "knot": 0.514444444,
      "mach (standard)": 340.3,
    }
  }
};

type Category = keyof typeof UNITS | "Temperature";

export default function UnitConverterPage() {
  const [category, setCategory] = useState<Category>("Length");
  
  const [value1, setValue1] = useState<string>("1");
  const [unit1, setUnit1] = useState<string>("meter");
  
  const [value2, setValue2] = useState<string>("100");
  const [unit2, setUnit2] = useState<string>("centimeter");

  const [precision, setPrecision] = useState<number>(6);
  const [formula, setFormula] = useState<string>("");

  useEffect(() => {
    if (category === "Temperature") {
      setUnit1("celsius");
      setUnit2("fahrenheit");
      setValue1("0");
      setValue2("32");
      updateFormula("celsius", "fahrenheit", "Temperature");
    } else {
      const keys = Object.keys(UNITS[category].units);
      setUnit1(keys[0]);
      setUnit2(keys[1]);
      setValue1("1");
      const ratio = UNITS[category].units[keys[0] as keyof typeof UNITS[typeof category]["units"]] / UNITS[category].units[keys[1] as keyof typeof UNITS[typeof category]["units"]];
      setValue2(formatNum(1 * ratio));
      updateFormula(keys[0], keys[1], category);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, precision]);

  const formatNum = (num: number) => {
     if (isNaN(num)) return "";
     return Number(num.toFixed(precision)).toString();
  };

  const updateFormula = (u1: string, u2: string, cat: Category) => {
      if (u1 === u2) {
         setFormula("Multiply by 1");
         return;
      }
      
      if (cat === "Temperature") {
         if (u1 === "celsius" && u2 === "fahrenheit") setFormula("(°C × 9/5) + 32 = °F");
         else if (u1 === "celsius" && u2 === "kelvin") setFormula("°C + 273.15 = K");
         else if (u1 === "fahrenheit" && u2 === "celsius") setFormula("(°F - 32) × 5/9 = °C");
         else if (u1 === "fahrenheit" && u2 === "kelvin") setFormula("(°F - 32) × 5/9 + 273.15 = K");
         else if (u1 === "kelvin" && u2 === "celsius") setFormula("K - 273.15 = °C");
         else if (u1 === "kelvin" && u2 === "fahrenheit") setFormula("(K - 273.15) × 9/5 + 32 = °F");
      } else {
         const catData = UNITS[cat];
         const r1 = catData.units[u1 as keyof typeof catData.units];
         const r2 = catData.units[u2 as keyof typeof catData.units];
         const conversionFactor = r1 / r2;
         
         if (conversionFactor > 1) {
             setFormula(`Multiply by ${formatNum(conversionFactor)}`);
         } else if (conversionFactor < 1) {
             setFormula(`Divide by ${formatNum(1 / conversionFactor)}`);
         } else {
             setFormula("Multiply by 1");
         }
      }
  };

  const convert = (val: number, fromUnit: string, toUnit: string, cat: Category): number => {
    if (cat === "Temperature") {
      if (fromUnit === toUnit) return val;
      if (fromUnit === "celsius" && toUnit === "fahrenheit") return (val * 9/5) + 32;
      if (fromUnit === "celsius" && toUnit === "kelvin") return val + 273.15;
      if (fromUnit === "fahrenheit" && toUnit === "celsius") return (val - 32) * 5/9;
      if (fromUnit === "fahrenheit" && toUnit === "kelvin") return (val - 32) * 5/9 + 273.15;
      if (fromUnit === "kelvin" && toUnit === "celsius") return val - 273.15;
      if (fromUnit === "kelvin" && toUnit === "fahrenheit") return (val - 273.15) * 9/5 + 32;
      return val;
    } else {
      const catData = UNITS[cat];
      const fromRatio = catData.units[fromUnit as keyof typeof catData.units];
      const toRatio = catData.units[toUnit as keyof typeof catData.units];
      return (val * fromRatio) / toRatio;
    }
  };

  const handleValue1Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setValue1(val);
    const num = parseFloat(val);
    if (!isNaN(num)) {
      const res = convert(num, unit1, unit2, category);
      setValue2(formatNum(res));
    } else {
      setValue2("");
    }
  };

  const handleValue2Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setValue2(val);
    const num = parseFloat(val);
    if (!isNaN(num)) {
      const res = convert(num, unit2, unit1, category);
      setValue1(formatNum(res));
    } else {
      setValue1("");
    }
  };

  const handleUnit1Change = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newUnit = e.target.value;
    setUnit1(newUnit);
    updateFormula(newUnit, unit2, category);
    const num = parseFloat(value1);
    if (!isNaN(num)) {
      const res = convert(num, newUnit, unit2, category);
      setValue2(formatNum(res));
    }
  };

  const handleUnit2Change = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newUnit = e.target.value;
    setUnit2(newUnit);
    updateFormula(unit1, newUnit, category);
    const num = parseFloat(value1);
    if (!isNaN(num)) {
      const res = convert(num, unit1, newUnit, category);
      setValue2(formatNum(res));
    }
  };

  const swap = () => {
    const tempUnit = unit1;
    setUnit1(unit2);
    setUnit2(tempUnit);
    
    const tempVal = value1;
    setValue1(value2);
    setValue2(tempVal);

    updateFormula(unit2, tempUnit, category);
  };

  const copyToClipboard = async (text: string) => {
     if (!text) return;
     await navigator.clipboard.writeText(text);
  };

  return (
    <ToolLayout
      title="Advanced Unit Converter"
      description="Instantly convert metrics across 8 advanced categories including Data Storage, Speed, Area, and Volume. Features precision controls and live formulas."
      slug="unit-converter"
      howToUse={[
        "Step 1: Select your measurement category from the top grid (e.g., Data Storage, Speed, Volume).",
        "Step 2: Use the dropdown menus to choose the specific units you want to convert between.",
        "Step 3: Type your number into the 'From' or 'To' input box. The tool converts in both directions instantly.",
        "Step 4: Review the 'Conversion Formula' at the bottom to understand exactly how the math works.",
        "Step 5: Adjust the 'Decimal Precision' slider if you need more exact scientific calculations.",
      ]}
      features={[
        "8 Extensive Categories: Length, Weight, Temperature, Data Storage, Area, Volume, Time, and Speed.",
        "Dynamic Formula Generation: Explains the exact math formula being used in real-time.",
        "Two-Way Binding: Type in either box to calculate backwards or forwards instantly.",
        "Precision Controls: Adjust decimal rounding from 0 up to 10 decimal places.",
        "Rapid Swap: One-click swapping of units for fast reciprocal math.",
        "100% Offline Capable: All conversions run locally without any backend APIs."
      ]}
      faqs={[
        {
          question: "How accurate is this Unit Converter?",
          answer: "Our tool uses scientifically exact ratios (e.g., 1 inch = exactly 0.0254 meters). You can adjust the 'Decimal Precision' up to 10 places to avoid rounding errors in critical engineering conversions."
        },
        {
          question: "Can I convert Data Storage like MB to GB?",
          answer: "Yes! In the 'Data Storage' tab, we use the standard binary prefixes (base 1024) used by Windows and most operating systems (e.g., 1 GB = 1024 MB)."
        },
        {
          question: "How do I see the math formula used?",
          answer: "Whenever you select two units, a green 'Formula' box will appear at the bottom showing exactly what multiplication, division, or algebraic formula (like Fahrenheit to Celsius) is being used under the hood."
        }
      ]}
    >
      <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full">
        
        {/* Category Grid Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-2xl border border-border bg-surface p-3 shadow-sm">
          {(["Length", "Weight", "Temperature", "Data Storage", "Area", "Volume", "Time", "Speed"] as Category[]).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-3 text-sm font-bold rounded-xl transition-all ${
                category === cat ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Converter Body */}
        <div className="flex flex-col gap-8 rounded-3xl border border-border bg-card p-6 md:p-10 shadow-lg relative overflow-hidden">
          
          {/* Decorative Glow */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-primary/5 rounded-full blur-[80px] pointer-events-none"></div>

          {/* Precision Control */}
          <div className="flex items-center justify-between bg-surface px-4 py-2 rounded-lg border border-border">
             <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Decimal Precision: <span className="text-foreground">{precision}</span></span>
             <input type="range" min="0" max="10" value={precision} onChange={(e) => setPrecision(parseInt(e.target.value))} className="w-32 accent-primary" />
          </div>

          <div className="grid md:grid-cols-[1fr_auto_1fr] gap-6 items-center relative z-10">
              
              {/* Input 1 (From) */}
              <div className="flex flex-col gap-3">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider pl-1">Convert From</label>
                <div className="flex flex-col rounded-2xl border-2 border-transparent bg-surface focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10 transition-all shadow-inner overflow-hidden">
                  <div className="relative">
                    <input
                      type="number"
                      value={value1}
                      onChange={handleValue1Change}
                      className="w-full bg-transparent px-6 py-6 text-3xl md:text-4xl font-black text-foreground focus:outline-none"
                    />
                    <button onClick={() => copyToClipboard(value1)} className="absolute top-4 right-4 text-xs font-bold text-primary bg-primary/10 hover:bg-primary/20 px-2 py-1 rounded">Copy</button>
                  </div>
                  <select
                    value={unit1}
                    onChange={handleUnit1Change}
                    className="w-full bg-input px-6 py-4 text-sm font-bold uppercase tracking-wider text-muted-foreground border-t border-border focus:outline-none cursor-pointer hover:bg-muted/50 transition-colors"
                  >
                    {category === "Temperature" ? (
                      <>
                        <option value="celsius">Celsius (°C)</option>
                        <option value="fahrenheit">Fahrenheit (°F)</option>
                        <option value="kelvin">Kelvin (K)</option>
                      </>
                    ) : (
                      Object.keys(UNITS[category].units).map((u) => (
                        <option key={u} value={u} className="capitalize">{u}</option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              {/* Swap Button */}
              <div className="flex justify-center my-4 md:my-0 mt-6">
                <button
                  onClick={swap}
                  className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-border bg-surface text-xl text-muted-foreground transition-all hover:bg-primary hover:border-primary hover:text-primary-foreground active:scale-90 shadow-md hover:shadow-primary/30"
                  title="Swap Units"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/></svg>
                </button>
              </div>

              {/* Input 2 (To) */}
              <div className="flex flex-col gap-3">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider pl-1">Convert To</label>
                <div className="flex flex-col rounded-2xl border-2 border-transparent bg-surface focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10 transition-all shadow-inner overflow-hidden">
                  <div className="relative">
                    <input
                      type="number"
                      value={value2}
                      onChange={handleValue2Change}
                      className="w-full bg-transparent px-6 py-6 text-3xl md:text-4xl font-black text-foreground focus:outline-none"
                    />
                    <button onClick={() => copyToClipboard(value2)} className="absolute top-4 right-4 text-xs font-bold text-primary bg-primary/10 hover:bg-primary/20 px-2 py-1 rounded">Copy</button>
                  </div>
                  <select
                    value={unit2}
                    onChange={handleUnit2Change}
                    className="w-full bg-input px-6 py-4 text-sm font-bold uppercase tracking-wider text-muted-foreground border-t border-border focus:outline-none cursor-pointer hover:bg-muted/50 transition-colors"
                  >
                    {category === "Temperature" ? (
                      <>
                        <option value="celsius">Celsius (°C)</option>
                        <option value="fahrenheit">Fahrenheit (°F)</option>
                        <option value="kelvin">Kelvin (K)</option>
                      </>
                    ) : (
                      Object.keys(UNITS[category].units).map((u) => (
                        <option key={u} value={u} className="capitalize">{u}</option>
                      ))
                    )}
                  </select>
                </div>
              </div>

          </div>

          {/* Formula Display */}
          <div className="flex items-center justify-center mt-2">
             <div className="bg-success/10 text-success border border-success/20 px-6 py-3 rounded-xl flex items-center gap-3">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                <span className="text-sm font-bold tracking-wide">Formula: <span className="font-mono ml-1">{formula}</span></span>
             </div>
          </div>

        </div>
      </div>
    </ToolLayout>
  );
}
