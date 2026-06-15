"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

// Unit conversions based on a base unit for each category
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
    }
  },
  "Data Storage": {
    base: "byte",
    units: {
      "byte": 1,
      "kilobyte (KB)": 1024,
      "megabyte (MB)": 1048576,
      "gigabyte (GB)": 1073741824,
      "terabyte (TB)": 1099511627776,
    }
  }
};

type Category = keyof typeof UNITS | "Temperature";

export default function UnitConverterPage() {
  const [category, setCategory] = useState<Category>("Length");
  
  // States for the two inputs
  const [value1, setValue1] = useState<string>("1");
  const [unit1, setUnit1] = useState<string>("meter");
  
  const [value2, setValue2] = useState<string>("100");
  const [unit2, setUnit2] = useState<string>("centimeter");

  // When category changes, reset the selected units
  useEffect(() => {
    if (category === "Temperature") {
      setUnit1("celsius");
      setUnit2("fahrenheit");
      setValue1("0");
      setValue2("32");
    } else {
      const keys = Object.keys(UNITS[category].units);
      setUnit1(keys[0]);
      setUnit2(keys[1]);
      setValue1("1");
      // Compute the initial value for value2 based on the default units
      const ratio = UNITS[category].units[keys[0] as keyof typeof UNITS[typeof category]["units"]] / UNITS[category].units[keys[1] as keyof typeof UNITS[typeof category]["units"]];
      setValue2(String(1 * ratio));
    }
  }, [category]);

  const convert = (val: number, fromUnit: string, toUnit: string, cat: Category): number => {
    if (cat === "Temperature") {
      // Temperature requires special formulas
      if (fromUnit === toUnit) return val;
      if (fromUnit === "celsius" && toUnit === "fahrenheit") return (val * 9/5) + 32;
      if (fromUnit === "celsius" && toUnit === "kelvin") return val + 273.15;
      if (fromUnit === "fahrenheit" && toUnit === "celsius") return (val - 32) * 5/9;
      if (fromUnit === "fahrenheit" && toUnit === "kelvin") return (val - 32) * 5/9 + 273.15;
      if (fromUnit === "kelvin" && toUnit === "celsius") return val - 273.15;
      if (fromUnit === "kelvin" && toUnit === "fahrenheit") return (val - 273.15) * 9/5 + 32;
      return val;
    } else {
      // Standard ratio conversion
      const catData = UNITS[cat];
      const fromRatio = catData.units[fromUnit as keyof typeof catData.units];
      const toRatio = catData.units[toUnit as keyof typeof catData.units];
      // Convert to base, then to target
      const baseValue = val * fromRatio;
      return baseValue / toRatio;
    }
  };

  const handleValue1Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setValue1(val);
    const num = parseFloat(val);
    if (!isNaN(num)) {
      const res = convert(num, unit1, unit2, category);
      // Format to avoid super long decimals
      setValue2(Number(res.toFixed(8)).toString());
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
      setValue1(Number(res.toFixed(8)).toString());
    } else {
      setValue1("");
    }
  };

  const handleUnit1Change = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newUnit = e.target.value;
    setUnit1(newUnit);
    const num = parseFloat(value1);
    if (!isNaN(num)) {
      const res = convert(num, newUnit, unit2, category);
      setValue2(Number(res.toFixed(8)).toString());
    }
  };

  const handleUnit2Change = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newUnit = e.target.value;
    setUnit2(newUnit);
    const num = parseFloat(value1);
    if (!isNaN(num)) {
      const res = convert(num, unit1, newUnit, category);
      setValue2(Number(res.toFixed(8)).toString());
    }
  };

  const swap = () => {
    const tempUnit = unit1;
    setUnit1(unit2);
    setUnit2(tempUnit);
    
    const tempVal = value1;
    setValue1(value2);
    setValue2(tempVal);
  };

  return (
    <ToolLayout
      title="Unit Converter"
      description="Instantly convert length, weight, temperature, and data storage units. Fast, free, and completely online."
      slug="unit-converter"
      howToUse={[
        "Select your measurement category from the top (e.g., Length, Weight, Temperature).",
        "Select the unit you are converting from using the left dropdown.",
        "Select the unit you want to convert to using the right dropdown.",
        "Type your number into either input box. The conversion happens instantly as you type.",
        "Click the Swap button (↕️) to flip the units quickly.",
      ]}
      features={[
        "Supports Length, Weight, Temperature, and Data Storage",
        "Two-way instant conversion as you type",
        "Highly precise decimal math up to 8 places",
        "One-click unit swapping",
        "Works entirely in your browser without uploading any data",
      ]}
      faqs={[
        {
          question: "How accurate is the Unit Converter?",
          answer:
            "Our tool uses standard international ratios for length, weight, and data, and exact formulas for temperature. It calculates precision up to 8 decimal places for maximum accuracy.",
        },
        {
          question: "Does it support Metric and Imperial systems?",
          answer:
            "Yes! You can seamlessly convert between Metric (Meters, Kilograms, Celsius) and Imperial (Miles, Pounds, Fahrenheit) within the same category.",
        },
      ]}
    >
      <div className="flex flex-col gap-6 max-w-2xl mx-auto w-full">
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 justify-center rounded-xl border border-border bg-surface p-2">
          {(["Length", "Weight", "Temperature", "Data Storage"] as Category[]).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                category === cat ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Converter Body */}
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6 shadow-sm">
          {/* Input 1 */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center rounded-xl border border-input-border bg-input overflow-hidden focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/50">
              <input
                type="number"
                value={value1}
                onChange={handleValue1Change}
                className="w-full flex-1 bg-transparent px-4 py-4 text-xl font-medium text-foreground focus:outline-none"
              />
              <select
                value={unit1}
                onChange={handleUnit1Change}
                className="bg-surface px-4 py-4 text-sm font-medium text-foreground border-l border-input-border focus:outline-none cursor-pointer"
              >
                {category === "Temperature" ? (
                  <>
                    <option value="celsius">Celsius</option>
                    <option value="fahrenheit">Fahrenheit</option>
                    <option value="kelvin">Kelvin</option>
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
          <div className="flex justify-center -my-2 relative z-10">
            <button
              onClick={swap}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-muted-foreground transition-transform hover:bg-muted hover:text-foreground active:scale-95 shadow-sm"
              title="Swap Units"
            >
              ↕️
            </button>
          </div>

          {/* Input 2 */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center rounded-xl border border-input-border bg-input overflow-hidden focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/50">
              <input
                type="number"
                value={value2}
                onChange={handleValue2Change}
                className="w-full flex-1 bg-transparent px-4 py-4 text-xl font-medium text-foreground focus:outline-none"
              />
              <select
                value={unit2}
                onChange={handleUnit2Change}
                className="bg-surface px-4 py-4 text-sm font-medium text-foreground border-l border-input-border focus:outline-none cursor-pointer"
              >
                {category === "Temperature" ? (
                  <>
                    <option value="celsius">Celsius</option>
                    <option value="fahrenheit">Fahrenheit</option>
                    <option value="kelvin">Kelvin</option>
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
      </div>
    </ToolLayout>
  );
}
